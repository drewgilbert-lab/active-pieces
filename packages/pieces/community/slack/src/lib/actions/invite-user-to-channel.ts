import { slackAuth } from '../auth';
import { createAction } from '@activepieces/pieces-framework';
import { autoAddBot, singleSelectChannelInfo, slackChannel, userId } from '../common/props';
import { tryAddBotToChannel } from '../common/utils';
import { WebClient } from '@slack/web-api';
import { getBotToken, getUserToken, SlackAuthValue } from '../common/auth-helpers';

export const inviteUserToChannelAction = createAction({
	auth: slackAuth,
	name: 'invite-user-to-channel',
	displayName: 'Invite User to Channel',
	description: 'Invites an existing User to an existing channel.',
	audience: 'both',
	aiMetadata: { description: 'Add an existing workspace user to an existing channel as a member. Both the channel and the user must already exist. Effectively idempotent in result since a user already in the channel stays a member, though Slack returns an error if they are already present.', idempotent: false },
	props: {
		info: singleSelectChannelInfo,
		channel: slackChannel(true),
		autoAddBot,
		userId: userId(true),
	},
	async run(context) {
		const { channel, autoAddBot: shouldAddBot } = context.propsValue;
		const botToken = getBotToken(context.auth as SlackAuthValue);

		if (shouldAddBot) {
			await tryAddBotToChannel({
				botToken,
				userToken: getUserToken(context.auth as SlackAuthValue),
				channel,
			});
		}

		const client = new WebClient(botToken);
		return await client.conversations.invite({
			channel,
			users: `${context.propsValue.userId}`,
		});
	},
});
