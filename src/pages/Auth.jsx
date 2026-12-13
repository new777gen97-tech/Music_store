import { GoogleLogin } from '@react-oauth/google'
import { useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Auth() {
  const { user, loginWithGoogle, loginWithTelegram } = useAuth()
  const navigate = useNavigate()
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://telegram.org/js/telegram-widget.js?22'
    document.body.appendChild(script)
    return () => script.remove()
  }, [])

  const onTelegram = () => {
    if (!window.Telegram?.Login) { alert('Telegram ещё загружается, попробуйте снова'); return }
    window.Telegram.Login.auth({ bot_id: 9021904163, request_access: 'write' }, async (data) => {
      if (!data) return
      try {
        await loginWithTelegram(data)
        navigate('/instruments', { replace: true })
      } catch {
        alert('Не удалось войти через Telegram')
      }
    })
  }

  if (user) return <Navigate to="/" replace />

  const onSuccess = async (r) => {
    await loginWithGoogle(r.credential)
    navigate('/instruments', { replace: true })
  }

  return (
    <div className="page login">
      <h1>Авторизация</h1>
      <p className="muted">Войдите, чтобы добавлять инструменты в корзину.</p>
      <div className="gbtn">
      <GoogleLogin onSuccess={onSuccess} onError={() => alert('Не удалось войти через Google')}
        shape="pill" size="large" width="280" text="signin_with" locale="ru" />
      </div>
      <button type="button" className="btn btn--white tg" onClick={onTelegram}>
        <img src="/img/telegram.png" alt="" /> Войти через Телеграм
      </button>
    </div>
  )
}
