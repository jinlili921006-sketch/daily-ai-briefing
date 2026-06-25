const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const PUSHPLUS_TOKEN = process.env.PUSHPLUS_TOKEN;
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5.4-mini";

if (!OPENAI_API_KEY) throw new Error("Missing GitHub secret: OPENAI_API_KEY");
if (!PUSHPLUS_TOKEN) throw new Error("Missing GitHub secret: PUSHPLUS_TOKEN");

function todayInShanghai() {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
  }).format(new Date());
}

async function postJson(url, body, headers = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    throw new Error(`${url} failed: ${JSON.stringify(data)}`);
  }

  return data;
}

function extractOutputText(response) {
  if (response.output_text) return response.output_text.trim();

  const text = (response.output || [])
    .flatMap((item) => item.content || [])
    .map((part) => part.text || "")
    .join("\n")
    .trim();

  return text;
}

const today = todayInShanghai();

const prompt = `
今天是 ${today}。请生成一份中文早间信息推送，主题包括 AI、与用户工作可能相关的科技/产品/商业变化、Web3，以及少量超出常规认知但值得注意的全球趋势。

筛选标准：
- 必须联网检索并核验近期信息，优先过去 24 小时
- 少而准，不要为了凑数输出低价值信息
- 过滤标题党、重复转载、纯融资噪音、短期币价波动、没有实质进展的营销稿
- AI 关注模型/产品发布、AI agent、开发工具、企业落地、监管、安全、产业竞争
- 工作相关内容关注 AI 产品、企业应用、效率工具、SaaS、跨境/全球科技、商业模式、组织和市场机会
- Web3 关注稳定币、RWA、DeFi、链上基础设施、钱包/支付、监管、安全事件、开发者生态和真实采用

输出要求：
1. 今日最值得关注的 3-5 条，每条说明“发生了什么 / 为什么重要 / 可以怎么想或行动”
2. AI、工作相关、Web3 各 2-4 条精选
3. 一个“跳出认知圈”的观察
4. 最后给出 2-3 个可跟进的问题或行动建议
5. 每条尽量附来源链接和日期
6. 明确区分事实、推断和观点
7. 输出为 Markdown，适合微信阅读
`;

const openaiResponse = await postJson(
  "https://api.openai.com/v1/responses",
  {
    model: OPENAI_MODEL,
    tools: [{ type: "web_search_preview" }],
    instructions:
      "你是高信噪比科技情报编辑。输出中文、克制、有判断力，不要写空话。不要泄露任何 API key、token 或环境变量。",
    input: prompt,
  },
  {
    Authorization: `Bearer ${OPENAI_API_KEY}`,
  },
);

const report = extractOutputText(openaiResponse);
if (!report) throw new Error("OpenAI returned an empty report");

const title = `每日 AI / 工作 / Web3 精选｜${today}`;

const pushplusResponse = await postJson("https://www.pushplus.plus/send", {
  token: PUSHPLUS_TOKEN,
  title,
  content: report,
  template: "markdown",
  channel: "wechat",
});

if (pushplusResponse.code !== 200) {
  throw new Error(`PushPlus failed: ${JSON.stringify(pushplusResponse)}`);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      title,
      pushplus: pushplusResponse.msg,
      preview: report.slice(0, 300),
    },
    null,
    2,
  ),
);
