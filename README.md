# SpendWise

SpendWise is a lightweight personal expense tracker that helps you see where your money is going. Add, filter, and remove expenses; review your current-month spending, transaction count, average expense, and category breakdown. Your entries are saved in your browser on this device.

The first time the app opens in a browser with no saved SpendWise data, it starts with example expenses: Food ($150), Coffee ($150), Transport ($20), Entertainment ($100), and Transaction ($50, Other). They total $470 and can be edited by deleting them and adding your own expenses.

## Technologies Used

- HTML5
- CSS3 (responsive layout)
- Vanilla JavaScript
- Browser local storage
- GitHub and Netlify (static-site hosting and continuous deployment)

## Project Photos

The supplied SkillProof Kalobeyei training photos are included in `assets/` and displayed in the project information section:

- [Computer training](./assets/skillproof-kalobeyei.png)
- [Electrical-installation training](./assets/skillproof-electrical-training.jpg)
- [Electrical-installation training cohort](./assets/skillproof-electrical-cohort.jpg)
- [Women’s vocational training](./assets/skillproof-women-entrepreneurship.jpg)

## GitHub Repository

**Public repository:** `https://github.com/<your-github-username>/spendwise`  
Replace this placeholder with the public repository URL after creating and pushing the repository.

## Live Netlify Website

**Live site:** `<add-your-live-netlify-url-here>`  
Replace this placeholder with the published URL after the first successful Netlify deployment. Choose an available, memorable Netlify subdomain such as `spendwise-budget-tracker.netlify.app`.

## Run Locally

This is a static website and does not need a package install or build step. Open `index.html` in a browser, or serve this folder with a local static web server. Browser storage is tied to the browser and device where the site is opened.

## Deployment Process Summary

1. Create a **public** GitHub repository named `spendwise` and push all project files.
2. In Netlify, choose **Add new site → Import an existing project**, connect GitHub, and select the `spendwise` repository.
3. Use the repository root as the publish directory. No build command is needed; [`netlify.toml`](./netlify.toml) sets the publish directory to `.`.
4. Deploy the site, then change the generated Netlify subdomain to an available SpendWise-related name in **Site configuration → Site details → Change site name**.
5. Test the live site, then make a visible change, commit it, and push it to the connected branch. Confirm a new Netlify deploy completes and the change appears on the live site.
6. Replace the GitHub and Netlify placeholders above with the real URLs and commit the completed README.

## Deployment Testing Checklist

- Open the live homepage and check the layout at desktop and mobile widths.
- Add an expense and confirm the totals, transaction list, and category breakdown update.
- Reload the page and confirm the expense remains; filter by category and delete an expense.
- Check the browser console and network panel for missing styles, scripts, or other assets.
- Push a visible change to the connected GitHub branch and verify the corresponding Netlify deploy succeeds and updates the site.

## Challenges Encountered During Deployment

The starter project was a plain static site rather than a framework app, so there is no build output folder to publish. The deploy must publish the repository root; the included Netlify configuration makes that explicit. The initial project also did not yet include a working expense-entry flow, so the tracker needed to be completed before deployment testing. GitHub and Netlify account linking, the public repository, and the live deployment still need to be completed by the account owner.

## Lessons Learned

- A static site can be deployed without a build command when its HTML, CSS, and JavaScript are ready to serve.
- The publish directory must match the location of the site's `index.html`.
- Connecting a GitHub branch to Netlify enables repeatable automatic deployments after pushes.
- Testing real interactions, browser storage, responsive layouts, and asset loading is part of deployment—not just checking that the homepage opens.
- Browser local storage is convenient for a small demo, but it does not sync data across devices or users.
