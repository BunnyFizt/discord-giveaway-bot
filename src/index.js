require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const {
  isRegistered,
  registerUser,
  getGuildRegistrations,
  clearGuildRegistrations,
} = require('./storage');

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const REGISTER_BUTTON_ID = 'giveaway_register_button';
const REGISTER_MODAL_ID = 'giveaway_register_modal';
const IGN_INPUT_ID = 'ign_input';

function buildGiveawayEmbed(title, description, entryCount) {
  return new EmbedBuilder()
    .setTitle(`🎉 ${title}`)
    .setDescription(description || 'กดปุ่มด้านล่างเพื่อลงทะเบียนเข้าร่วม!')
    .addFields({ name: 'ผู้ลงทะเบียนแล้ว', value: `${entryCount} คน`, inline: true })
    .setColor(0x5865f2)
    .setFooter({ text: '1 Discord user ลงทะเบียนได้ 1 ชื่อเท่านั้น' });
}

function buildRegisterRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(REGISTER_BUTTON_ID)
      .setLabel('ลงทะเบียน')
      .setEmoji('🎉')
      .setStyle(ButtonStyle.Primary),
  );
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async (interaction) => {
  try {
    // ---- Slash commands ----
    if (interaction.isChatInputCommand()) {
      const { commandName } = interaction;

      if (commandName === 'setup-giveaway') {
        const title = interaction.options.getString('title');
        const description = interaction.options.getString('description');
        const entryCount = Object.keys(getGuildRegistrations(interaction.guildId)).length;

        await interaction.reply({
          embeds: [buildGiveawayEmbed(title, description, entryCount)],
          components: [buildRegisterRow()],
        });
        return;
      }

      if (commandName === 'draw') {
        const entries = getGuildRegistrations(interaction.guildId);
        const userIds = Object.keys(entries);

        if (userIds.length === 0) {
          await interaction.reply({ content: '❌ ยังไม่มีผู้ลงทะเบียนเลย', ephemeral: true });
          return;
        }

        const winnerId = userIds[Math.floor(Math.random() * userIds.length)];
        const winner = entries[winnerId];

        const embed = new EmbedBuilder()
          .setTitle('🎊 ประกาศผู้ชนะ!')
          .setDescription(`ยินดีด้วย <@${winnerId}>!\n\n**In-Game Name:** ${winner.ign}`)
          .setColor(0xffd700);

        await interaction.reply({ embeds: [embed] });
        return;
      }

      if (commandName === 'list-entries') {
        const entries = getGuildRegistrations(interaction.guildId);
        const userIds = Object.keys(entries);

        if (userIds.length === 0) {
          await interaction.reply({ content: 'ยังไม่มีผู้ลงทะเบียน', ephemeral: true });
          return;
        }

        const list = userIds
          .map((id, i) => `${i + 1}. <@${id}> — ${entries[id].ign}`)
          .join('\n');

        await interaction.reply({
          content: `**รายชื่อผู้ลงทะเบียน (${userIds.length} คน)**\n${list}`,
          ephemeral: true,
        });
        return;
      }

      if (commandName === 'reset-entries') {
        clearGuildRegistrations(interaction.guildId);
        await interaction.reply({ content: '✅ ล้างรายชื่อผู้ลงทะเบียนทั้งหมดแล้ว', ephemeral: true });
        return;
      }
    }

    // ---- Button: open registration modal ----
    if (interaction.isButton() && interaction.customId === REGISTER_BUTTON_ID) {
      if (isRegistered(interaction.guildId, interaction.user.id)) {
        await interaction.reply({
          content: '⚠️ คุณลงทะเบียนไปแล้ว! (1 คนลงได้ 1 ชื่อเท่านั้น)',
          ephemeral: true,
        });
        return;
      }

      const modal = new ModalBuilder()
        .setCustomId(REGISTER_MODAL_ID)
        .setTitle('ลงทะเบียนเข้าร่วม Giveaway');

      const ignInput = new TextInputBuilder()
        .setCustomId(IGN_INPUT_ID)
        .setLabel('In-Game Name ของคุณ')
        .setStyle(TextInputStyle.Short)
        .setMinLength(2)
        .setMaxLength(32)
        .setPlaceholder('ใส่ชื่อในเกมของคุณ')
        .setRequired(true);

      modal.addComponents(new ActionRowBuilder().addComponents(ignInput));
      await interaction.showModal(modal);
      return;
    }

    // ---- Modal submit: save registration ----
    if (interaction.isModalSubmit() && interaction.customId === REGISTER_MODAL_ID) {
      const ign = interaction.fields.getTextInputValue(IGN_INPUT_ID).trim();

      const result = registerUser(interaction.guildId, interaction.user.id, ign);

      if (!result.ok) {
        await interaction.reply({
          content: `⚠️ คุณลงทะเบียนไปแล้วด้วยชื่อ **${result.existing.ign}**`,
          ephemeral: true,
        });
        return;
      }

      await interaction.reply({
        content: `✅ ลงทะเบียนสำเร็จ! In-Game Name: **${ign}**`,
        ephemeral: true,
      });

      // Update the original giveaway message's entry count if possible
      if (interaction.message) {
        const entryCount = Object.keys(getGuildRegistrations(interaction.guildId)).length;
        const oldEmbed = interaction.message.embeds[0];
        if (oldEmbed) {
          const newEmbed = EmbedBuilder.from(oldEmbed).setFields({
            name: 'ผู้ลงทะเบียนแล้ว',
            value: `${entryCount} คน`,
            inline: true,
          });
          await interaction.message.edit({ embeds: [newEmbed] }).catch(() => {});
        }
      }
      return;
    }
  } catch (err) {
    console.error('Interaction error:', err);
    if (interaction.isRepliable()) {
      await interaction.reply({ content: '❌ เกิดข้อผิดพลาด ลองใหม่อีกครั้ง', ephemeral: true }).catch(() => {});
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
