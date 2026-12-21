# Setup steps for Jen

Click paths in the Cloudflare dashboard and on GitHub, in order. Cloudflare sometimes renames a menu or button; if one isn't there, send Claude a screenshot. Never paste a password or key into chat.

## 1. The database (done)
D1 database `hairlove`. Its ID is in `wrangler.jsonc`.

## 2. Merge the pull request
On github.com, open **HairLove** → **Pull requests** → the open one → **Merge pull request** → **Confirm merge**. Do this before step 3: Cloudflare builds what's on `main`.

## 3. Connect the repo to Cloudflare
1. Open **dash.cloudflare.com** → **Workers & Pages** → **Create application**.
2. Choose **GitHub** (or **Import a repository**), then **HairLove**. If it isn't listed, choose the link to change which repositories Cloudflare can see on GitHub, add HairLove, and come back.
3. The project name must be exactly `hairlove`. Leave the other boxes as they are.
4. **Save and Deploy**. It's done when the build says **Success**.

From then on, every merge deploys by itself.

## 4. The address
**Workers & Pages** → **hairlove** → **Settings** → **Domains & Routes** → **Add** → **Custom Domain** → type `hairlove.immotus.app` → **Add domain**. It can take a few minutes to work.

## 5. The OPS_TOKEN secret
The same secret as in Lifehack, but with its own value. It's what you type to sign in to `/ops`.
1. Make a long random password in your password manager (30 characters or more) and save it as "HairLove ops".
2. **Workers & Pages** → **hairlove** → **Settings** → **Variables and Secrets** → **Add**.
3. Type: **Secret**. Name: `OPS_TOKEN`. Value: the password. Then **Deploy**.

## 6. Tiff's link
1. Open **hairlove.immotus.app/ops** and sign in with the `OPS_TOKEN` value. It should say **Database is up to date**.
2. Under **Tiff's link**, press and hold the address and copy it. Open it yourself first.
3. Text it to Tiff. Only that link can send comments, so send the whole thing.
4. On her iPhone she opens it in Safari, then taps **Share** → **Add to Home Screen**.

## 7. So Claude can read her comments
In the first session after she comments, Claude opens a secure form. Copy the key from **/ops** → **Claude's key** → **Show**, and paste it into that form only.
