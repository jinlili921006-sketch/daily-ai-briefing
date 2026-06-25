# Daily AI / Work / Web3 Briefing to WeChat

这个方案不用 Pipedream 付费。它用 GitHub Actions 每天自动运行一次，在云端调用 OpenAI 生成早报，再用 PushPlus 发到微信。

注意：GitHub Actions 对这种每天一次的小任务通常够用；OpenAI API 本身仍会按使用量收费，PushPlus 微信公众号通道通常免费。

## 1. 创建 GitHub 仓库

1. 打开 https://github.com/new
2. Repository name 可以填 `daily-ai-briefing`
3. 选 Private 或 Public 都可以
4. 创建仓库

## 2. 上传文件

把这个文件夹里的内容上传到仓库，保持路径不变：

```text
.github/workflows/daily-briefing.yml
scripts/daily-briefing.mjs
```

## 3. 添加密钥

在 GitHub 仓库页面：

1. 点 `Settings`
2. 点 `Secrets and variables`
3. 点 `Actions`
4. 在 `Secrets` 里新增：
   - `OPENAI_API_KEY`
   - `PUSHPLUS_TOKEN`

不要把这两个值写进代码里。

## 4. 可选：设置模型

还是在 `Secrets and variables` -> `Actions`：

1. 切到 `Variables`
2. 新增变量：
   - Name: `OPENAI_MODEL`
   - Value: `gpt-5.4-mini`

如果你没有添加这个变量，脚本默认也会使用 `gpt-5.4-mini`。

## 5. 测试

1. 打开仓库的 `Actions`
2. 选择 `Daily AI Work Web3 Briefing`
3. 点 `Run workflow`
4. 等它跑完
5. 查看微信是否收到 PushPlus 消息

## 6. 自动运行时间

它会每天北京时间 08:30 自动运行。

GitHub Actions 的定时任务偶尔会延迟几分钟，这是正常的。

## 7. 如果失败

常见原因：

- `OPENAI_API_KEY` 没填，或 API 账户没有可用额度
- `PUSHPLUS_TOKEN` 填错，或 PushPlus 账号没有关注公众号
- OpenAI 模型名不可用，可以把 `OPENAI_MODEL` 改成你账户可用的模型
- GitHub Actions 刚创建后，第一次定时可能不会马上触发，先用 `Run workflow` 手动测试
