import {SwipeAction, List} from 'antd-mobile';
import type {ReactNode} from 'react';

interface SwipeableListItemProps {
    children: ReactNode;
    description?: ReactNode;
    extra?: ReactNode;
    onEdit?: () => void;
    onDisable?: () => void;
    disableText?: string;
    disableColor?: string;
}

export default function SwipeableListItem({
                                              children,
                                              description,
                                              extra,
                                              onEdit,
                                              onDisable,
                                              disableText = '停用',
                                              disableColor = '#ff4d4f',
                                          }: SwipeableListItemProps) {
    const rightActions = [];

    if (onEdit) {
        rightActions.push({
            key: 'edit',
            text: '编辑',
            color: '#1677ff',
            onClick: onEdit,
        });
    }

    if (onDisable) {
        rightActions.push({
            key: 'disable',
            text: disableText,
            color: disableColor,
            onClick: onDisable,
        });
    }

    const item = (
        <List.Item description={description} extra={extra}>
            {children}
        </List.Item>
    );

    if (rightActions.length === 0) return item;

    return (
        <SwipeAction
            rightActions={rightActions.map((a) => ({
                key: a.key,
                text: <span style={{color: '#fff', fontSize: 13}}>{a.text}</span>,
                color: a.color,
                onClick: a.onClick,
            }))}
        >
            {item}
        </SwipeAction>
    );
}
