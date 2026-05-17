const axios = require('axios')

const API_URL = process.env.AI_API_URL
const API_KEY = process.env.AI_API_KEY
const MODEL = process.env.AI_MODEL

async function chat(prompt) {

    try {

        const response = await axios.post(
            API_URL,
            {
                model: MODEL,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7
            },
            {
                headers: {
                    Authorization: `Bearer ${API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        )

        return response.data.choices[0].message.content

    } catch (error) {

        console.log(error.response?.data || error.message)

        return null
    }
}

// AI旅行总结
async function generateSummary(content) {

    const prompt = `
请根据下面旅行日记，
生成一句有氛围感的旅行短句。

要求：
1. 不要提“作者”
2. 不要AI口吻
3. 不要总结感
4. 像旅行随笔
5. 100字左右
6. 文艺、自然、治愈

旅行内容：
${content}
`

    return await chat(prompt)
}

// AI标题优化
async function optimizeTitle(title, content) {

    const prompt = `
请优化下面旅行日记标题：

要求：
1. 简短
2. 有旅行感
3. 不要解释
4. 不要加书名号
5. 不超过15字
6. 像小红书旅行博主标题

原标题：
${title}

内容：
${content}
`

    return await chat(prompt)
}

module.exports = {
    generateSummary,
    optimizeTitle
}