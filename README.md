# KNOA Skills · 你的 AI 外脑

KNOA 是你的 AI 外脑。读过的文章、划过的重点，存进 KNOA，等到写作、做研究或拿主意时，哪怕只记得一个模糊的想法，也能让 AI 帮你找回原文、串起线索。

用 [**knoa-knowledge**](skills/knoa-knowledge/SKILL.md) 把 KNOA 接到常用的 AI 助手里，就可以这样问：

> 我记得读过一篇文章，说新用户注册后别急着教他所有功能。帮我找找那篇文章，再结合我收藏的其他案例，看看我们的新手引导可以怎么改。记得附上原文链接。

**KNOA is your AI second brain.** Connect it to your AI assistant to recall what you’ve read, connect ideas across saved sources, and trace answers back to the original passages.

## 安装与配置

需要 Node.js 22.13 或更高版本，无需安装 npm 依赖。

1. 下载本仓库，将 [knoa-knowledge](skills/knoa-knowledge) 整个文件夹复制到 AI 客户端的 Skills 目录，保留其中的 scripts 文件夹。
2. 在 KNOA 的「设置 → 连接 AI 客户端」中为当前客户端创建专用密钥。
3. 在客户端环境中设置 `KNOA_BASE_URL` 为可信的 KNOA 站点根地址（例如 `https://knoa.example.org`），将 `KNOA_API_KEY` 保存到客户端的密钥管理器。仅本机回环地址可使用 HTTP。

**权限范围**　密钥可读取账号下所有知识库的已归档资料。指定知识库只会筛选本次搜索结果。检索内容会发送给 AI 客户端，请勿将密钥粘贴到聊天或提交到 Git。

## Quick start

Copy the entire `skills/knoa-knowledge` folder into your client's skills directory. Use Node.js 22.13+ and set `KNOA_BASE_URL` to your trusted HTTPS origin. Create a dedicated key in **Settings → Connect AI clients** and store it privately as `KNOA_API_KEY`. The key covers all archived collections. Retrieved content goes to the client.

Run these commands from the repository root with both variables configured. Replace the example IDs with values from the preceding results.

```sh
cd skills/knoa-knowledge
node scripts/knoa.mjs list
node scripts/knoa.mjs search "增长" --base "collection-id" --limit 5
node scripts/knoa.mjs get "item-id"
```

Omit `--base` to search across collections. To continue reading, append the returned numeric `nextOffset` to the get command.

## Offline tests

Run `node --test tests/knowledge.test.mjs` from the repository root. Tests use mock responses and require no credentials.

## License

[MIT](LICENSE) © 2026 jijane-tech
