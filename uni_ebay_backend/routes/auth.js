import express from 'express'
import { register, login, verifyEmail, forgotPassword, resetPassword } from '../controllers/authController.js'
import { onlyText } from '../middleware/auth.js'

const router = express.Router()
router.use(onlyText)

router.post('/register', register)
router.post('/login', login)
router.get('/verify/:token', verifyEmail)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password/:token', resetPassword)

export default router