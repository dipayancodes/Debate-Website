# Deploying

Every push to `main` goes live on Vercel in a minute or two.

**The address is `https://www.debatetoday.org`.** The bare domain sends people there.

## Connecting Discord

The site reads two channels: the topic of the day and the news. For that it needs a bot
token, stored in Vercel and nowhere else. **Never commit it, and never paste it into a chat.**

### The safest way: a small bot that can only read

The main bot can manage the server, so its token is worth protecting. A second bot that can
only read two channels does the job and can do no harm.

1. Open <https://discord.com/developers/applications> and choose **New Application**. Call it
   something like "Website reader".
2. Open **Bot** in the menu. Turn on **Message Content Intent** and save. Without it, Discord
   sends the posts with their text removed.
3. On the same page, choose **Reset Token** and copy it. Discord shows it once.
4. Open **General Information** and copy the **Application ID**. Put it into this address in
   place of `APP_ID`, open it, and add the bot to the server. It asks for View Channels and
   Read Message History, and nothing else.

   ```
   https://discord.com/oauth2/authorize?client_id=APP_ID&scope=bot&permissions=66560
   ```

5. If the topic or news channel is limited to certain roles, give the new bot's role
   permission to view it.

### Add the token to Vercel

1. Vercel, then the project, then **Environment Variables** in the menu on the left.
2. Name: `DISCORD_BOT_TOKEN`. Value: the token. Type: **Secret**.
3. **Save**, then **Deployments**, the three dots on the newest one, and **Redeploy**. A new
   variable only takes effect after a new deployment.

### If the topic or news doesn't appear

Vercel, then the project, then **Logs**, and search for `[discord]`. The message says what to
do.

| Message | What to do |
| --- | --- |
| the token was not accepted | Copy the token again, update the variable, redeploy |
| the bot cannot see this channel | Give the bot View Channel and Read Message History there |
| posts arrive without their text | Turn on Message Content Intent for that bot |
| the channel was not found | Update the ids in `src/lib/discord/config.ts` |
| the widget answered 403 | Discord, Server Settings, Widget, turn it on. It supplies the online count and the invitation |

Messages that start with `[photos]` say why a news story does without the photo of its outlet,
or that Wikimedia did not hand over one of the site's own. Nothing needs doing: the story shows
another photo, and the site tries again by itself.

If a token ever leaks, reset it in the Developer Portal straight away and update the variable.

## Vercel settings

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Build command | `npm run build` |
| Install command | `npm install` |
| Production branch | `main` |
| Node.js version | 22.x |

Vercel also runs one job, listed in `vercel.json`: it opens `/news/find-photos` once a night to
look up the photos for the day's news. It needs no setting up and is included in the free plan.
**Settings**, then **Cron Jobs**, shows when it last ran.

The Astro adapter decides what is built once and what runs on request, so the output folder
setting doesn't matter.

## The domain

The nameservers point at Vercel, which runs the DNS. In **Settings**, **Domains**:

- `www.debatetoday.org` serves the site.
- `debatetoday.org` is set to redirect to `www.debatetoday.org`.

Every Vercel project also keeps a `.vercel.app` address, and the free plan can't switch it
off. Don't try to redirect it in `vercel.json`: the page still loads there, but its styles
and pictures get redirected away. Every page names `www.debatetoday.org` as its real address,
so search engines list only that one.

### Email protection

The domain sends no email. These records stop anybody else pretending that it does. If the
DNS ever moves, add them again.

| Type | Name | Value |
| --- | --- | --- |
| MX | `@` | `.` with priority 0 |
| TXT | `@` | `v=spf1 -all` |
| TXT | `_dmarc` | `v=DMARC1; p=reject` |
