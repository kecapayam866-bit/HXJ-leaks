
require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    PermissionsBitField,
    ChannelType,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder,
    StringSelectMenuBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    Events
} = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent
    ]
});

// ================= SETTINGS =================

const VERIFY_CHANNEL_ID = '1504481532503654540';
const TICKET_CHANNEL_ID = '1504481639659733083';

const MEMBER_ROLE_ID = '1504481924633329797';
const STAFF_ROLE_ID = '1504482070464827442';

// CATEGORY IDS
const BUY_CATEGORY_ID = '1504482343388315678';
const SUPPORT_CATEGORY_ID = '1504482412040683741';
const OTHER_CATEGORY_ID = '1504482506437820486';

// CHANGE THIS BANNER
const BANNER_IMAGE = 'https://cdn.discordapp.com/attachments/1503118269568127166/1504483114054058075/image.png?ex=6a072696&is=6a05d516&hm=ea70592565bedeedaeb4e16e44a9898252cc32021fdacb1717fffcfa9deae5cc&';

// ============================================

client.once('ready', async () => {
    console.log(`${client.user.tag} is online!`);

    // ================= VERIFY PANEL =================

    const verifyChannel = await client.channels.fetch(VERIFY_CHANNEL_ID);

    const verifyEmbed = new EmbedBuilder()
        .setTitle('Verification')
        .setDescription('React here to be verified here.')
        .setColor('Blue')
        .setImage(BANNER_IMAGE);

    const verifyRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('verify_button')
            .setLabel('Verify')
            .setStyle(ButtonStyle.Success)
    );

    await verifyChannel.send({
        embeds: [verifyEmbed],
        components: [verifyRow]
    });

    // ================= TICKET PANEL =================

    const ticketChannel = await client.channels.fetch(TICKET_CHANNEL_ID);

    const ticketEmbed = new EmbedBuilder()
        .setTitle('Create a Ticket')
        .setDescription(
            'Need help? Open a ticket below using the menu.'
        )
        .setColor('Purple')
        .setImage(BANNER_IMAGE);

    const ticketMenu = new StringSelectMenuBuilder()
        .setCustomId('ticket_menu')
        .setPlaceholder('Select your ticket type')
        .addOptions([
            {
                label: 'Vault Buy',
                description: 'Open a vault buy ticket',
                value: 'vault_buy'
            },
            {
                label: 'Support',
                description: 'Get support',
                value: 'support'
            },
            {
                label: 'Other',
                description: 'Other help',
                value: 'other'
            }
        ]);

    const ticketRow = new ActionRowBuilder().addComponents(ticketMenu);

    await ticketChannel.send({
        embeds: [ticketEmbed],
        components: [ticketRow]
    });
});

// ================= INTERACTIONS =================

client.on(Events.InteractionCreate, async interaction => {

    // ================= VERIFY =================

    if (interaction.isButton() && interaction.customId === 'verify_button') {

        const memberRole = interaction.guild.roles.cache.get(MEMBER_ROLE_ID);

        await interaction.member.roles.add(memberRole);

        return interaction.reply({
            content: 'You are now verified.',
            ephemeral: true
        });
    }

    // ================= CREATE TICKET =================

    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_menu') {

        const choice = interaction.values[0];

        let categoryID;
        let ticketName;

        if (choice === 'vault_buy') {
            categoryID = BUY_CATEGORY_ID;
            ticketName = 'vault-buy';
        }

        if (choice === 'support') {
            categoryID = SUPPORT_CATEGORY_ID;
            ticketName = 'support';
        }

        if (choice === 'other') {
            categoryID = OTHER_CATEGORY_ID;
            ticketName = 'other';
        }

        const channel = await interaction.guild.channels.create({
            name: `${ticketName}-${interaction.user.username}`,
            type: ChannelType.GuildText,
            parent: categoryID,
            permissionOverwrites: [
                {
                    id: interaction.guild.id,
                    deny: [PermissionsBitField.Flags.ViewChannel]
                },
                {
                    id: interaction.user.id,
                    allow: [
                        PermissionsBitField.Flags.ViewChannel,
                        PermissionsBitField.Flags.SendMessages,
                        PermissionsBitField.Flags.ReadMessageHistory
                    ]
                },
                {
                    id: STAFF_ROLE_ID,
                    allow: [
                        PermissionsBitField.Flags.ViewChannel,
                        PermissionsBitField.Flags.SendMessages,
                        PermissionsBitField.Flags.ReadMessageHistory
                    ]
                }
            ]
        });

        const ticketEmbed = new EmbedBuilder()
            .setTitle('Ticket Opened')
            .setDescription(`A staff member will claim this ticket soon.\n\nCategory: ${choice.replace('_', ' ')}`)
            .setColor('Green');

        const buttons = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('close_ticket')
                .setLabel('Close Ticket')
                .setStyle(ButtonStyle.Danger),

            new ButtonBuilder()
                .setCustomId('claim_ticket')
                .setLabel('Claim Ticket')
                .setStyle(ButtonStyle.Primary),

            new ButtonBuilder()
                .setCustomId('rename_ticket')
                .setLabel('Rename Ticket')
                .setStyle(ButtonStyle.Secondary),

            new ButtonBuilder()
                .setCustomId('transcript_ticket')
                .setLabel('Send Transcript')
                .setStyle(ButtonStyle.Secondary)
        );

        await channel.send({
            content: `${interaction.user} <@&${STAFF_ROLE_ID}>`,
            embeds: [ticketEmbed],
            components: [buttons]
        });

        return interaction.reply({
            content: `Your ticket has been created: ${channel}`,
            ephemeral: true
        });
    }

    // ================= CLOSE =================

    if (interaction.isButton() && interaction.customId === 'close_ticket') {

        await interaction.reply({
            content: 'Closing ticket in 5 seconds...'
        });

        setTimeout(() => {
            interaction.channel.delete();
        }, 5000);
    }

    // ================= CLAIM =================

    if (interaction.isButton() && interaction.customId === 'claim_ticket') {

        await interaction.reply({
            content: `${interaction.user} claimed this ticket.`
        });
    }

    // ================= RENAME =================

    if (interaction.isButton() && interaction.customId === 'rename_ticket') {

        const modal = new ModalBuilder()
            .setCustomId('rename_modal')
            .setTitle('Rename Ticket');

        const nameInput = new TextInputBuilder()
            .setCustomId('new_name')
            .setLabel('New Ticket Name')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const row = new ActionRowBuilder().addComponents(nameInput);

        modal.addComponents(row);

        return interaction.showModal(modal);
    }

    // ================= TRANSCRIPT =================

    if (interaction.isButton() && interaction.customId === 'transcript_ticket') {

        return interaction.reply({
            content: 'Transcript system not added yet.',
            ephemeral: true
        });
    }

    // ================= MODAL SUBMIT =================

    if (interaction.isModalSubmit() && interaction.customId === 'rename_modal') {

        const newName = interaction.fields.getTextInputValue('new_name');

        await interaction.channel.setName(newName);

        return interaction.reply({
            content: `Ticket renamed to ${newName}`,
            ephemeral: true
        });
    }
});

client.login(process.env.TOKEN);
