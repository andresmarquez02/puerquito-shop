# Plantillas de correo — Supabase Auth

Pega el contenido de cada archivo en **Supabase Dashboard → Authentication → Email Templates**.

| Archivo | Template en Supabase |
|---|---|
| `confirm-signup.html` | Confirm signup |
| `reset-password.html` | Reset password |
| `magic-link.html` | Magic Link |
| `change-email.html` | Change Email Address |
| `invite.html` | Invite user |

## Sujetos sugeridos (Subject)

- **Confirm signup:** `Confirma tu correo — Puerquito Shop`
- **Reset password:** `Restablecer tu contraseña de Puerquito Shop`
- **Magic Link:** `Tu enlace de acceso a Puerquito Shop`
- **Change Email:** `Confirma tu nuevo correo en Puerquito Shop`
- **Invite:** `Te invitaron a Puerquito Shop`

## Variables disponibles

- `{{ .ConfirmationURL }}` — enlace de acción (único uso).
- `{{ .Email }}` — correo actual del usuario.
- `{{ .NewEmail }}` — solo en Change Email.
- `{{ .Token }}` / `{{ .TokenHash }}` — si usas OTP numérico.
- `{{ .SiteURL }}` — URL configurada en Project Settings.

## Configuración complementaria

1. **Site URL y redirect URLs** (Auth → URL Configuration):
   - Site URL: `https://tu-dominio.com`
   - Redirect URLs: agrega `/reset-password`, `/login`, `/complete-profile`.
2. **SMTP propio** (Auth → SMTP Settings): sin esto Supabase limita a ~3 correos/hora. Recomendado: Resend, Postmark o SendGrid.
3. **Rate limits** (Auth → Rate Limits): sube los límites de email una vez conectado tu SMTP.
