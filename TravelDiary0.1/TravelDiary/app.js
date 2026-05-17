require('dotenv').config()
const express = require('express')
const path = require('path')
const session = require('express-session')
const flash = require('connect-flash')
const methodOverride = require('method-override')

require('dotenv').config()

const app = express()

app.set('view engine', 'ejs')

app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public')))
app.use(methodOverride('_method'))

app.use(session({
    secret: 'travel-diary-secret',
    resave: false,
    saveUninitialized: false
}))

app.use(flash())

app.use((req, res, next) => {
    res.locals.user = req.session.user
    res.locals.success = req.flash('success')
    res.locals.error = req.flash('error')
    next()
})

app.use('/', require('./routes/index'))
app.use('/auth', require('./routes/auth'))
app.use('/diary', require('./routes/diary'))

const PORT = 3000

app.listen(PORT, () => {
    console.log(`Server running: http://localhost:${PORT}`)
})