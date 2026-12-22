require('dotenv').config();
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('setup-giveaway')
    .setDescription('โพสต์ข้อความลงทะเบียน giveaway พร้อมปุ่มลงทะเบียน (แอดมินเท่านั้น)')
    .addStringOption(option =>
      option.setName('title')
        .setDescription('หัวข้อ giveaway')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('description')
        .setDescription('รายละเอียดของรางวัล')
        .setRequired(false))
    .setDefaultMemberPermissions(0), // admin only by default (can be changed in server settings)

  new SlashCommandBuilder()
    .setName('draw')
    .setDescription('สุ่มผู้ชนะ 1 คนจากรายชื่อที่ลงทะเบียน (แอดมินเท่านั้น)')
    .setDefaultMemberPermissions(0),

  new SlashCommandBuilder()
    .setName('list-entries')
    .setDescription('ดูรายชื่อผู้ที่ลงทะเบียนทั้งหมด (แอดมินเท่านั้น)')
    .setDefaultMemberPermissions(0),

  new SlashCommandBuilder()
    .setName('reset-entries')
    .setDescription('ล้างรายชื่อผู้ลงทะเบียนทั้งหมด (แอดมินเท่านั้น)')
    .setDefaultMemberPermissions(0),
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log('Deploying slash commands...');

    // Guild-specific deploy = instant. Remove GUILD_ID logic for global (takes up to 1hr) deploy.
    if (process.env.GUILD_ID) {
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands },
      );
      console.log('Deployed commands to guild:', process.env.GUILD_ID);
    } else {
      await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands },
      );
      console.log('Deployed global commands.');
    }
  } catch (error) {
    console.error(error);
  }
})();
