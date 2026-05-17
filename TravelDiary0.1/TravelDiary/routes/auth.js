const express = require('express')
const bcrypt = require('bcryptjs')
const router = express.Router()
const db = require('../database/db')

router.get('/login', (req, res) => {
    res.render('auth/login')
})

router.get('/register', (req, res) => {
    res.render('auth/register')
})

router.post('/register', async (req, res) => {
    const { username, password } = req.body
    const hashedPassword = await bcrypt.hash(password, 10)

    db.run(
        `INSERT INTO users (username, password) VALUES (?, ?)`,
        [username, hashedPassword],
        (err) => {
            if (err) {
                req.flash('error', '用户名已存在')
                return res.redirect('/auth/register')
            }
            req.flash('success', '注册成功')
            res.redirect('/auth/login')
        }
    )
})

router.post('/login', (req, res) => {
    const { username, password } = req.body

    db.get(
        `SELECT * FROM users WHERE username = ?`,
        [username],
        async (err, user) => {
            if (!user) {
                req.flash('error', '用户不存在')
                return res.redirect('/auth/login')
            }
            const match = await bcrypt.compare(password, user.password)
            if (!match) {
                req.flash('error', '密码错误')
                return res.redirect('/auth/login')
            }
            req.session.user = user
            res.redirect('/diary')
        }
    )
})

router.get('/logout', (req, res) => {
    req.session.destroy()
    res.redirect('/')
})

module.exports = router