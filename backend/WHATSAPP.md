# WhatsApp setup

The integration uses Meta's WhatsApp Cloud API. Configure these environment variables on the backend:

```env
WHATSAPP_ACCESS_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_DISPLAY_NUMBER=+1...
WHATSAPP_GRAPH_API_VERSION=v27.0
WHATSAPP_VERIFY_TOKEN=<a-long-random-string>
WHATSAPP_APP_SECRET=...
WHATSAPP_NOTIFICATION_TEMPLATE=tmm_transaction_alert
WHATSAPP_TEMPLATE_LANGUAGE=en
FINANCE_TIMEZONE=Asia/Kolkata
```

Set the Meta webhook callback URL to `https://<backend-host>/api/whatsapp/webhook`, use the same `WHATSAPP_VERIFY_TOKEN`, and subscribe to the `messages` webhook field. Keep the callback HTTPS and configure the Meta app secret so incoming webhook signatures are checked.

Create and get approval for a WhatsApp template named by `WHATSAPP_NOTIFICATION_TEMPLATE`, with one body text parameter (for example, `{{1}}`). Transaction notifications are sent only when the user enables them in Settings and the approved template is configured. WhatsApp requires approved templates for notifications outside the customer service window.

Users generate a one-time link code in Settings and send `LINK <code>` to the configured business number. Codes expire after ten minutes. Once linked, users can message `HELP` for the supported finance commands. `STOP` disables notifications; users can still request summaries. `UNLINK` from Settings removes the phone association.
