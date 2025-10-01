# Stake & Steak · Production Only（不使用 Sandbox）

> 本版本去除了所有 Sandbox 逻辑，仅支持 **Production 模式**。请直接在 **Pi Browser** 中、通过 **Developer Portal 配置的 App URL** 访问。

## 使用步骤
1. 部署到一个公网域名（推荐 Render，得到 https://xxx.onrender.com）。
2. 在 **Pi Developer Portal** 把 **App URL** 填为你的公网域名，保存。
3. 在服务器上设置环境变量：
   - `PI_SERVER_API_KEY`（服务端调用 /approve 和 /complete）
   - `SESSION_SECRET`
4. 运行：
```bash
npm install
cp .env.example .env   # Windows 请手动复制
# 编辑 .env，填上 API Key 和 SESSION_SECRET
npm start
```
5. 在 **Pi Browser** 打开你的 App URL（例如 https://xxx.onrender.com），点击 **Authenticate** 与 **测试押金支付** 完成整条链路。

## 注意事项
- 不使用 Sandbox 意味着你会在主环境上进行真实支付，请用极小金额进行验证。
- 访问的域名必须与 Developer Portal 的 **App URL 完全一致**（包含协议/子域名）。
- 前端页面中已移除 `sandbox:true`，初始化为 `Pi.init({ version: '2.0' })`。
