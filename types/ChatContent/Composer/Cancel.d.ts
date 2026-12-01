import * as React from 'react'

/**
 * ChatContent.Composer.Cancel 的 props
 * 继承 button 的所有 HTML 属性
 * 默认行为：onClick 调用 aui.cancel()；非执行中时禁用按钮
 */
export interface ChatContentComposerCancelProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children?: React.ReactNode
}

export declare class ChatContentComposerCancel extends React.Component<ChatContentComposerCancelProps, any> { }
