
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
  PermissionsBitField
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const command = new SlashCommandBuilder()
  .setName("setup")
  .setDescription("تجهيز سيرفر روبلوكس بالكامل")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

const roles = [
  ["Owner", 0],
  ["Admin", 0],
  ["Moderator", 0],
  ["Developer", 0],
  ["Map Tester", 0],
  ["Member", 0]
];

async function createRole(guild, name) {
  let role = guild.roles.cache.find(r => r.name === name);
  if (!role) {
    role = await guild.roles.create({ name });
  }
  return role;
}

async function createCategory(guild, name, privateRoom = false) {
  let category = guild.channels.cache.find(
    c => c.name === name && c.type === ChannelType.GuildCategory
  );

  if (!category) {
    category = await guild.channels.create({
      name,
      type: ChannelType.GuildCategory
    });
  }

  return category;
}

async function createRoom(guild, name, category) {
  let channel = guild.channels.cache.find(
    c => c.name === name &&
    c.parentId === category.id &&
    c.type === ChannelType.GuildText
  );

  if (!channel) {
    await guild.channels.create({
      name,
      type: ChannelType.GuildText,
      parent: category.id
    });
  }
}

client.once("ready", async () => {
  console.log(`Bot online: ${client.user.tag}`);

  const rest = new REST({ version: "10" }).setToken(
    process.env.BOT_TOKEN
  );

  await rest.put(
    Routes.applicationCommands(client.user.id),
    { body: [command.toJSON()] }
  );

  console.log("Slash commands registered");
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "setup") return;

  if (!interaction.memberPermissions.has(
    PermissionFlagsBits.ManageGuild
  )) {
    return interaction.reply({
      content: "ما عندك صلاحية تنفيذ الأمر.",
      ephemeral: true
    });
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    const guild = interaction.guild;

    for (const [name] of roles) {
      await createRole(guild, name);
    }

    const structure = {
      "📢・المعلومات": [
        "الاعلانات",
        "القوانين",
        "اخبار-الماب",
        "التحديثات"
      ],
      "💬・المجتمع": [
        "الشات-العام",
        "الصور",
        "الاقتراحات",
        "فعاليات"
      ],
      "🎮・روبلوكس": [
        "روابط-اللعبة",
        "بلاغات-الماب",
        "مساعدة-اللاعبين"
      ],
      "🎫・الدعم": [
        "فتح-تذكرة",
        "الشكاوى"
      ],
      "🔒・الإدارة": [
        "شات-الإدارة",
        "سجل-الإدارة",
        "الاجتماعات"
      ],
      "🛠・المطورين": [
        "شات-المطورين",
        "تطوير-الماب",
        "أفكار-التطوير"
      ]
    };

    for (const [categoryName, rooms] of Object.entries(structure)) {
      const category = await createCategory(guild, categoryName);

      for (const room of rooms) {
        await createRoom(guild, room, category);
      }
    }

    await interaction.editReply(
      "تم تجهيز الرومات والرتب الأساسية بنجاح!"
    );

  } catch (error) {
    console.error(error);
    await interaction.editReply(
      "صار خطأ أثناء التجهيز. تأكد من صلاحيات البوت."
    );
  }
});

client.login(process.env.BOT_TOKEN);
