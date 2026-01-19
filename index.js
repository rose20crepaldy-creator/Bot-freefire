// BOT DE APOSTAS FREE FIRE – DISCORD (FULL SINGLE FILE)
// Node.js + discord.js v14 + MongoDB


import {
Client,
GatewayIntentBits,
ActionRowBuilder,
ButtonBuilder,
ButtonStyle,
EmbedBuilder,
ModalBuilder,
TextInputBuilder,
TextInputStyle
} from "discord.js";
import mongoose from "mongoose";


// ================= CONFIG =================
const TOKEN = "SEU_TOKEN";
const MONGO_URI = "SUA_MONGO_URI";
const COINS_POR_WIN = 200;
const COINS_POR_LOSE = 0;


// ================= CLIENT =================
const client = new Client({
intents: [
GatewayIntentBits.Guilds,
GatewayIntentBits.GuildMessages,
GatewayIntentBits.MessageContent,
GatewayIntentBits.GuildMembers
]
});


// ================= DATABASE =================
mongoose.connect(MONGO_URI);


const User = mongoose.model("User", new mongoose.Schema({
discordId: String,
nick: String,
coins: { type: Number, default: 0 },
wins: { type: Number, default: 0 },
loses: { type: Number, default: 0 },
partidas: { type: Number, default: 0 }
}));


const Fila = mongoose.model("Fila", new mongoose.Schema({
nome: String,
valor: Number,
max: Number,
players: [String],
aberta: Boolean
}));


// ================= READY =================
client.once("ready", async () => {
console.log(✅ Bot online: ${client.user.tag});
});


// ================= COMANDO ÚNICO =================
client.on("interactionCreate", async interaction => {
if (!interaction.isChatInputCommand()) return;


if (interaction.commandName === "freefire") {
let fila = await Fila.findOne({ aberta: true });
if (!fila) fila = await Fila.create({ nome: "2v2 FREE FIRE", valor: 100, max: 4, players: [], aberta: true });


const embed = new EmbedBuilder()
  .setTitle("🔥 FREE FIRE – APOSTA")
  .setDescription(`Fila: **${fila.nome}**\nValor: **${fila.valor} coins**\nJogadores: ${fila.players.length}/${fila.max}`)
  .setColor(0xff6600);

const row = new ActionRowBuilder().addComponents(
  new ButtonBuilder().setCustomId("entrar").setLabel("Entrar na Fila").setStyle(ButtonStyle.Success),
  new ButtonBuilder().setCustomId("perfil").setLabel("Meu Perfil").setStyle(ButtonStyle.Primary)
);

await interaction.reply({ embeds: [embed], components: [row] });



}
});


// ================= BOTÕES =================
client.on("interactionCreate", async interaction => {
if (!interaction.isButton()) return;


let user = await User.findOne({ discordId: interaction.user.id });
if (!user) user = await User.create({ discordId: interaction.user.id, nick: interaction.user.username });


const fila = await Fila.findOne({ aberta: true });


if (interaction.customId === "entrar") {
if (fila.players.includes(interaction.user.id))
return interaction.reply({ content: "❌ Você já está na fila", ephemeral: true });


if (fila.players.length >= fila.max)
  return interaction.reply({ content: "❌ Fila cheia", ephemeral: true });

fila.players.push(interaction.user.id);
await fila.save();

if (fila.players.length === fila.max) {
  fila.aberta = false;
  await fila.save();

  const modal = new ModalBuilder()
    .setCustomId("ss")
    .setTitle("Enviar SS da Vitória");

  modal.addComponents(
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("link")
        .setLabel("Link da Print")
        .setStyle(TextInputStyle.Short)
    )
  );

  await interaction.showModal(modal);
} else {
  await interaction.reply({ content: "


