# How a change reaches the live site

Two long-lived branches:

- `main` is the live site, www.watchfusionkenya.com, hosted by Wix. store.watchfusionkenya.com forwards to it.
- `develop` is where changes collect. Every change lands here first.

Both branches are protected on GitHub: they cannot be deleted or force-pushed, and the automatic checks must pass before a merge. This also keeps the setting that deletes a pull request's branch after merging from deleting `develop` when it is released into `main`.

## Steps

1. Work on a short branch (`feat/...`, `fix/...`, `chore/...`) cut from `develop`.
2. Open a pull request into `develop`. The checks (lint, type check, tests, Wix build) must pass and the change is reviewed.
3. Merge into `develop` with a merge commit.
4. Make a preview of `develop` (below). The owner looks at it and approves.
5. Open one pull request from `develop` into `main` that lists the changes it carries. Merge it with a merge commit.
6. Release `main`: automatically if auto-release is on, otherwise by hand (below).
7. A fix that cannot wait goes into `main` through its own pull request. Straight after, open a pull request from `main` into `develop` and merge it, so `develop` has the fix too and the two do not drift apart.

## Making a preview

On your own computer (Node 24.22.1 or later), on an up-to-date `develop`:

```bash
npm ci --ignore-scripts
npm run preview:wix
```

The first time, the Wix tool asks you to sign in. It prints a "Site" link that anyone who has it can open. It does not change the live shop. Send the link to the owner privately: the address contains a Wix account name, so keep it out of pull requests, issues and other public places. This is also why GitHub does not make preview links: its logs are public.

After a preview, `bash scripts/smoke.sh <link>` checks that the main pages load.

Source: https://dev.wix.com/docs/wix-cli/cli-for-headless/command-reference/project-commands/preview

## Releasing

By hand, on a clean copy of the newest `main` (Node 24.22.1 or later):

```bash
npm ci --ignore-scripts
read -rs WIX_CLIENT_SECRET && export WIX_CLIENT_SECRET
npm run release:wix
unset WIX_CLIENT_SECRET
bash scripts/smoke.sh https://www.watchfusionkenya.com --live
```

The second line waits for you to paste the server key, without showing it or keeping it in the shell history. Without the key the build stops. Do not run `wix release` by itself: it publishes whatever was built last, which may be a preview.

The release publishes the build and also saves a copy of the folder's files on Wix, leaving out hidden and git-ignored ones. If a Wix service changed the site's code, it asks before overwriting. It does not notice a release made from another computer or branch, so only one person or agent should release at a time.

**After every release, check the login return addresses.** On 1 January 2027 a release cleared them from the Wix OAuth app. Add `/login/callback` and `/login` for www.watchfusionkenya.com back in that app (fields: https://dev.wix.com/docs/api-reference/business-management/headless/skills/manage-oauth-apps). Until then members sign in by an older method, which has not been tested on the live site. Whether a release also clears the allowed redirect domains, used by checkout and logout, is not known. The `--live` check warns when the login address is missing.

Automatically: the "Release to Wix" workflow publishes every push to `main` once it is switched on. It does not add the login addresses; it only warns when they are missing. To switch it on:

1. Create an API key at https://manage.wix.com/account/api-keys.
2. In GitHub, limit the `Production` environment to `main`, then add two secrets to it: `WIX_API_KEY` and `WIX_CLIENT_SECRET`.
3. Add the repository variable `WIX_AUTO_DEPLOY` with the value `true`.

To switch it off, remove the variable. The workflow can also be started by hand from the Actions tab.

Source: https://dev.wix.com/docs/wix-cli/cli-for-headless/command-reference/project-commands/release

## Things to know

- A preview uses the live store. Adding to the cart works the same, and an order placed from it is a real order. Checkout also sends the shopper back to the live site, because the return addresses are fixed to www.watchfusionkenya.com in `src/components/CartModal.tsx` and `src/app/cart/page.tsx`.
- Everything in `develop` goes live together. To hold a change back, keep it out of `develop` until it is approved.
- Wix gives a preview the server key `WIX_CLIENT_SECRET`, but on 1 January 2027 did not give it to the live site, so a live build writes it into the server file. The other settings are public and are set by `scripts/wix-build.mjs`.
- Do not build for Wix from a folder whose `.env` files hold a secret. The build stops if it would ship one.
- Signing in and registering on a preview has not been tried.
