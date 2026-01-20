## Add your files

- [ ] [Create](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#create-a-file) or [upload](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#upload-a-file) files
- [ ] [Add files using the command line](https://docs.gitlab.com/ee/gitlab-basics/add-file.html#add-a-file-using-the-command-line) or push an existing Git repository with the following command:

```
cd existing_repo
git remote add origin https://gitlab.com/aytu-biopharma/aytu-npp-emails/aytu-npp-emails-gray-goldfish.git
git branch -M main
git push -uf origin main
```

### staging server:
<https://{{randomUrlGen}}.netlify.app/{{stuff}}


# MJML Gulp Starter


### MJML Starter for Email coding with Gulp, BrowserSync, Imagemin, & Zip

MJML is a new way of writing/building super fast HTML Email without caring too much about all the various hacks/fallbacks.
This starter was build to make it easier on your side to write MJML and preview the HTML rendered instantly in the browser as you code.
As Emails require to have lightweight images aswell, it also comes with imagemin to compress images as you add them.

### This starter uses these tools

- [MJML](https://mjml.io/) 4 processor for gulp (gulp-mjml),
- **BrowserSync** server for assets injections & automatic reload on changes,
- **Imagemin** for _lossless_ images compression with :
  - **gifsicle** — Compress GIF images
  - **jpegtran** — Compress JPEG images
  - **optipng** — Compress PNG images
  - **svgo** — Compress SVG images
- **MJML** starter template.

## Installation

### Requirements

- [NodeJS](https://nodejs.org/en/) (6 or greater)
- [Gulp](https://gulpjs.com/)

## Usage

Finally, run `npm start` to run Gulp & BrowserSync for development. Everything you will do will be created in a folder called `dist`. Images will be available in `dist` after imagemin completes its task. So refresh your page if things look funky.

```bash
npm start
```

Local development URL :

```bash
http://localhost:3000
```

## Manual email tests (config.json)

Run `npm run mail` to build as above, then send to specified email address for testing. _SMTP server details required (config.json)_

Similar to the Litmus tests, you can have the emails sent to a specified email address. Just like with the Litmus tests, you will need to provide AWS S3 account details in `config.json`. You will also need to specify to details of an SMTP server. The email address to send to emails to can either by configured in the `package.json` file or added as a parameter like so: `npm run mail -- --to="example.com"`

```json
{
  "aws": {
    "region": "us-east-1",
    "accessKeyId": "YOUR_ACCOUNT_KEY",
    "secretAccessKey": "YOUR_ACCOUNT_SECRET",
    "params": {
        "Bucket": "elasticbeanstalk-us-east-1-THIS_IS_JUST_AN_EXAMPLE"
    },
    "url": "https://s3.amazonaws.com/elasticbeanstalk-us-east-1-THIS_IS_JUST_AN_EXAMPLE"
  },
  "mail": {
    "to": [
      "example@domain.com"
    ],
    "from": "Company name <info@company.com",
    "smtp": {
      "auth": {
        "user": "example@domain.com",
        "pass": "12345678"
      },
      "host": "smtp.domain.com",
      "secureConnection": true,
      "port": 465
    }
  }
}
```

For a full list of Litmus' supported test clients(applications) see their [client list](https://litmus.com/emails/clients.xml).

**Caution:** AWS Service Fees will result, however, are usually very low do to minimal traffic. Use at your own discretion.

### Ready for production

When you are done building everything and you want to make a clean build for production, use the command line tool again and type `npm run build` :

```bash
npm run build
```

This will first delete your existing `dist/` folder, then process everything and send it into your `dist/` folder again. This is useful if you used different assets while developing and deleted some of them in your `src/` folder (what you delete in this folder will still exist in the `dist/` folder.

### Deployment to Eloqua and/or email marketing services

Run `npm run build` then `npm run zip`
Make a new build as above, then zip HTML and images for easy deployment to email marketing services. If error occurs, check image paths are set as absolute paths.

Enjoy coding ✌️

