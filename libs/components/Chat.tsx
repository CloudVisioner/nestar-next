import React, { useCallback, useEffect, useState } from 'react';
import { Avatar, Box, Stack } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen';
import MarkChatUnreadIcon from '@mui/icons-material/MarkChatUnread';
import { useRouter } from 'next/router';
import ScrollableFeed from 'react-scrollable-feed';
import { RippleBadge } from '../../scss/MaterialTheme/styled';
import { useReactiveVar } from '@apollo/client';
import { socketVar, userVar } from '../../apollo/store';
import { Member } from '../types/member/member';
import { sweetErrorAlert } from '../sweetAlert';
import { Messages } from '../config';
import { MemberType, MemberStatus, MemberAuthType } from '../enums/member.enum';

interface MessagePayload {
	event: string;
	text: string;
	memberData: Member;
}

interface InfoPayload {
	event: string;
	totalClients: number;
	memberData: Member;
	action: string;
}

const Chat = () => {
	const [messagesList, setMessagesList] = useState<MessagePayload[]>([]);
	const [onlineUsers, setOnlineUsers] = useState<number>(0);
	const [messageInput, setMessageInput] = useState<string>('');
	const [open, setOpen] = useState(false);
	const [openButton, setOpenButton] = useState(true);
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const socket = useReactiveVar(socketVar);

	useEffect(() => {
		socket.onmessage = (msg: any) => {
			const data = JSON.parse(msg.data);

			switch (data.event) {
				case 'info':
					setOnlineUsers(data.totalClients);
					break;
				case 'getMessages':
					setMessagesList(data.list);
					break;
				case 'message':
					const newMessage: MessagePayload = data;
					setMessagesList(prev => {
						const isFromCurrentUser = newMessage.memberData?._id === user?._id;
						const lastIndex = prev.length - 1;
						const isLastMessageMatching = lastIndex >= 0 && 
							prev[lastIndex].text === newMessage.text && 
							prev[lastIndex].memberData?._id === user?._id;

						if (!newMessage.memberData && user?._id && isLastMessageMatching) {
							const updated = [...prev];
							updated[lastIndex] = { ...newMessage, memberData: prev[lastIndex].memberData };
							return updated;
						}

						if (isFromCurrentUser && isLastMessageMatching) {
							const updated = [...prev];
							updated[lastIndex] = newMessage;
							return updated;
						}

						return [...prev, newMessage];
					});
					break;
			}
		};
	}, [socket, user?._id]);

	useEffect(() => {
		const timeoutId = setTimeout(() => {
			setOpenButton(true);
		}, 100);
		return () => clearTimeout(timeoutId);
	}, []);

	useEffect(() => {
		setOpen(false);
	}, [router.pathname]);

	const handleOpenChat = () => {
		setOpen((prevState) => !prevState);
	};

	const getInputMessageHandler = useCallback((e: any) => {
		setMessageInput(e.target.value);
	}, []);

	const getKeyHandler = (e: any) => {
		if (e.key === 'Enter') {
			onClickHandler();
		}
	};

	const onClickHandler = () => {
		if(!messageInput) {
			sweetErrorAlert(Messages.error4);
			return;
		}

		const optimisticMessage: MessagePayload = {
			event: 'message',
			text: messageInput,
			memberData: {
				_id: user?._id || '',
				memberType: (user?.memberType as MemberType) || MemberType.USER,
				memberStatus: (user?.memberStatus as MemberStatus) || MemberStatus.ACTIVE,
				memberAuthType: (user?.memberAuthType as MemberAuthType) || MemberAuthType.PHONE,
				memberPhone: user?.memberPhone || '',
				memberNick: user?.memberNick || '',
				memberFullName: user?.memberFullName || '',
				memberImage: user?.memberImage || '',
				memberAddress: user?.memberAddress || '',
				memberDesc: user?.memberDesc || '',
				memberProperties: user?.memberProperties || 0,
				memberRank: user?.memberRank || 0,
				memberArticles: user?.memberArticles || 0,
				memberPoints: user?.memberPoints || 0,
				memberLikes: user?.memberLikes || 0,
				memberViews: user?.memberViews || 0,
				memberComments: 0,
				memberWarnings: user?.memberWarnings || 0,
				memberBlocks: user?.memberBlocks || 0,
				createdAt: new Date(),
				updatedAt: new Date(),
			}
		};

		setMessagesList(prev => [...prev, optimisticMessage]);
		socket.send(JSON.stringify({event: 'message', data: messageInput}));
		setMessageInput('');
	};

	return (
		<Stack className="chatting">
			{openButton ? (
				<button className="chat-button" onClick={handleOpenChat}>
					{open ? <CloseFullscreenIcon /> : <MarkChatUnreadIcon />}
				</button>
			) : null}
			<Stack className={`chat-frame ${open ? 'open' : ''}`}>
				<Box className={'chat-top'} component={'div'}>
					<div style={{ fontFamily: 'Nunito' }}>Online Chat</div>
					<RippleBadge style={{ fontFamily: 'Nunito' }} badgeContent={onlineUsers} />
				</Box>
				<Box className={'chat-content'} id="chat-content" component={'div'}>
					<ScrollableFeed>
						<Stack className={'chat-main'}>
							<Box flexDirection={'row'} style={{ display: 'flex' }} sx={{ m: '10px 0px' }} component={'div'}>
								<div className={'welcome'}>Welcome to Live chat!</div>
							</Box>
							{messagesList.map((ele: MessagePayload) => {
								const { text, memberData } = ele;
								const memberImage = memberData?.memberImage
									? `${process.env.REACT_APP_API_URL}/${memberData.memberImage}`
									: '/img/profile/defaultUser.svg';

								return memberData?._id === user?._id ? (
									<Box
										component={'div'}
										flexDirection={'row'}
										style={{ display: 'flex' }}
										alignItems={'flex-end'}
										justifyContent={'flex-end'}
										sx={{ m: '10px 0px' }}
									>
										<div className={'msg-right'}>{text}</div>
									</Box>
								) : (
									<Box flexDirection={'row'} style={{ display: 'flex' }} sx={{ m: '10px 0px' }} component={'div'}>
										<Avatar alt={'jonik'} src={memberImage} />
										<div className={'msg-left'}>{text}</div>
									</Box>
								);
							})}
						</Stack>
					</ScrollableFeed>
				</Box>
				<Box className={'chat-bott'} component={'div'}>
					<input
						type={'text'}
						name={'message'}
						className={'msg-input'}
						placeholder={'Type message'}
						value={messageInput}
						onChange={getInputMessageHandler}
						onKeyDown={getKeyHandler}
					/>
					<button className={'send-msg-btn'} onClick={onClickHandler}>
						<SendIcon style={{ color: '#fff' }} />
					</button>
				</Box>
			</Stack>
		</Stack>
	);
};

export default Chat;
