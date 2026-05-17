const express = require('express')
const router = express.Router()
const db = require('../database/db')
const auth = require('../middleware/authMiddleware')
const {
    generateSummary,
    optimizeTitle
} = require('../services/aiService')
// 日记列表（所有人都能看，不用改）
router.get('/', (req, res) => {
    const sql = `
        SELECT diaries.*, users.username
        FROM diaries
        JOIN users ON diaries.user_id = users.id
        ORDER BY diaries.created_at DESC
    `
    db.all(sql, [], (err, diaries) => {
        res.render('diary/list', { diaries })
    })
})

// 发布日记页面（只有登录用户能进，不用改）
router.get('/create', auth, (req, res) => {
    res.render('diary/create')
})

// 提交新日记（只有登录用户能发，不用改）
router.post('/create', auth, async (req, res) => {

    const {
        title,
        content,
        location,
        travel_date
    } = req.body

    // AI生成
    const summary = await generateSummary(content)

    const aiTitle = await optimizeTitle(
        title,
        content
    )

    db.run(
        `
        INSERT INTO diaries
        (
            user_id,
            title,
            ai_title,
            summary,
            content,
            location,
            travel_date
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
            req.session.user.id,
            title,
            aiTitle,
            summary,
            content,
            location,
            travel_date
        ],
        () => {

            res.redirect('/diary')
        }
    )
})

// 日记详情页（所有人都能看，不用改）
router.get('/:id', (req, res) => {
    db.get(
        `SELECT diaries.*, users.username FROM diaries JOIN users ON diaries.user_id = users.id WHERE diaries.id = ?`,
        [req.params.id],
        (err, diary) => {
            if (!diary) {
                req.flash('error', '日记不存在')
                return res.redirect('/diary')
            }
            res.render('diary/detail', { diary, user: req.session.user })
        }
    )
})

// 【关键修复1】编辑日记页面：验证作者身份
router.get('/edit/:id', auth, (req, res) => {
    // 加上 AND user_id = ? 验证，只能查到当前用户自己的日记
    db.get(
        `SELECT * FROM diaries WHERE id = ? AND user_id = ?`,
        [req.params.id, req.session.user.id], // 把当前登录用户的ID传进去
        (err, diary) => {
            if (!diary) {
                req.flash('error', '你没有权限编辑这篇日记')
                return res.redirect('/diary')
            }
            res.render('diary/edit', { diary })
        }
    )
})

// 【关键修复2】提交编辑：验证作者身份
router.put('/edit/:id', auth, (req, res) => {
    const { title, content, location } = req.body
    // UPDATE 时加上 AND user_id = ?，只能修改自己的日记
    db.run(
        `UPDATE diaries SET title=?, content=?, location=? WHERE id=? AND user_id=?`,
        [title, content, location, req.params.id, req.session.user.id],
        function (err) {
            if (err) {
                req.flash('error', '修改失败')
                return res.redirect('/diary')
            }
            // 如果影响行数为0，说明没有匹配的日记（用户不是作者）
            if (this.changes === 0) {
                req.flash('error', '你没有权限修改这篇日记')
                return res.redirect('/diary')
            }
            res.redirect('/diary/' + req.params.id)
        }
    )
})

// 【关键修复3】删除日记：验证作者身份
router.delete('/:id', auth, (req, res) => {
    // DELETE 时加上 AND user_id = ?，只能删除自己的日记
    db.run(
        `DELETE FROM diaries WHERE id=? AND user_id=?`,
        [req.params.id, req.session.user.id],
        function (err) {
            if (err) {
                req.flash('error', '删除失败')
                return res.redirect('/diary')
            }
            // 如果影响行数为0，说明没有匹配的日记（用户不是作者）
            if (this.changes === 0) {
                req.flash('error', '你没有权限删除这篇日记')
                return res.redirect('/diary')
            }
            res.redirect('/diary')
        }
    )
})

module.exports = router