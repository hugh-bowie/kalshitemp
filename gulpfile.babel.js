'use strict';

import gulp from 'gulp';
import plugins from 'gulp-load-plugins';
import babel from 'gulp-babel';
import imagemin from 'gulp-imagemin';
import mjml from 'gulp-mjml';
import newer from 'gulp-newer';
import browserSync from 'browser-sync';
import del from 'del';
import fs from 'fs';
import path from 'path';
import merge from 'merge-stream';
import beep from 'beepbeep';
import yargs from 'yargs';


const $ = plugins();

// Look for the --production flag
const PRODUCTION = !!(yargs.argv.production);
const EMAIL = yargs.argv.to;

// Declare var so that both AWS and Litmus task can use it.
var CONFIG;


// Simple config: just set up paths for everything
const basePaths = {
	src: './src/',
	dist: './dist/',
};

const paths = {
	html: {
		src: basePaths.src + 'pages/*.mjml',
	},
	images: {
		src: basePaths.src + 'assets/*',
		dist: basePaths.dist + 'assets/'
	}
};


//
// `generateHtml` function:
// Transform the MJML files using `gulp-mjml` into HTML files
// Waiting for the process to be `done` before reloading the browsers
//
export const generateHtml = (done) => {
	gulp.src(paths.html.src)
		.pipe(mjml())
		.pipe(gulp.dest(basePaths.dist));
	browserSync.reload();
	done();
};


//
// `images` function:
// Get all the new images (gulp-newer), compress them through imagemin,
// throw them in the `dist` folder & then inject them with BrowserSync
//
export const images = (done) => {
	gulp.src(paths.images.src)
		.pipe(newer(paths.images.dist))
		.pipe(imagemin({
			verbose: true
		}))
		.pipe(gulp.dest(paths.images.dist))
		.pipe(browserSync.stream())
	done();
}


// Copy and compress into Zip
function zip() {
	var dist = 'dist';
	var ext = '.html';

	function getHtmlFiles(dir) {
		return fs.readdirSync(dir)
			.filter(function (file) {
				var fileExt = path.join(dir, file);
				var isHtml = path.extname(fileExt) == ext;
				return fs.statSync(fileExt).isFile() && isHtml;
			});
	}

	var htmlFiles = getHtmlFiles(dist);

	var moveTasks = htmlFiles.map(function (file) {
		var sourcePath = path.join(dist, file);
		var fileName = path.basename(sourcePath, ext);

		var moveHTML = gulp.src(sourcePath)
			.pipe($.rename(function (path) {
				path.dirname = fileName;
				return path;
			}));

		var moveImages = gulp.src(sourcePath)
			.pipe($.htmlSrc({ selector: 'img' }))
			.pipe($.rename(function (path) {
				path.dirname = fileName + '/' + path.dirname;
				return path;
			}));

		return merge(moveHTML, moveImages)
			.pipe($.zip(fileName + '.zip'))
			.pipe(gulp.dest('dist'));
	});

	return merge(moveTasks);
}


//
// `watch` function:
// Start a BrowserSync server on the `dist` folder which will listen
// to the changes on html & images generated
//
export const watch = () => {
	browserSync.init({
		server: basePaths.dist
	})
	gulp.watch(paths.html.src, generateHtml);
	gulp.watch(paths.images.src, images);
};

// Ensure creds for Litmus are at least there.
function creds(done) {
	var configPath = './config.json';
	try { CONFIG = JSON.parse(fs.readFileSync(configPath)); }
	catch (e) {
		beep();
		console.log('[AWS]'.bold.red + ' Sorry, there was an issue locating your config.json. Please see README.md');
		process.exit();
	}
	done();
}

//===========
//=========== NOTE: IN ORDER FOR PUBLISH TO WORK ON S3, YOUR POLICY HAS TO ALLOW THE FOLLOWING S3 ACTIONS:
//=========== go here https://www.npmjs.com/package/gulp-awspublish for exact
// Post images to AWS S3 so they are accessible to Litmus and manual test
function aws() {
	var publisher = !!CONFIG.aws ? $.awspublish.create(CONFIG.aws) : $.awspublish.create();
	var headers = {
		'Cache-Control': 'max-age=315360000, no-transform, public'
	};

	return gulp.src('./dist/assets/*')
		// publisher will add Content-Length, Content-Type and headers specified above
		// If not specified it will set x-amz-acl to public-read by default
		.pipe(publisher.publish(headers))

		// create a cache file to speed up consecutive uploads
		//.pipe(publisher.cache())

		// print upload updates to console
		.pipe($.awspublish.reporter());
}


// Send email to specified email for testing. If no AWS creds then do not replace img urls.
function mail() {
	var awsURL = !!CONFIG && !!CONFIG.aws && !!CONFIG.aws.url ? CONFIG.aws.url : false;

	if (EMAIL) {
		CONFIG.mail.to = [EMAIL];
	}

	return gulp.src('dist/**/*.html')
		.pipe($.if(!!awsURL, $.replace(/=('|")(\/?assets)/g, "=$1" + awsURL)))
		.pipe($.mail(CONFIG.mail))
		.pipe(gulp.dest('dist'));
}


// Simple clean task, deleting the `dist` folder
gulp.task('clean', () =>
	del([basePaths.dist])
);


// Build task: clean `dist/` folder & then run generateHtml & images tasks
gulp.task('build', gulp.series('clean', gulp.parallel(generateHtml, images)));

// Watch task: refering to the `watch` function - see above
gulp.task('watch', watch);

// Default task: start build task and watch
gulp.task('default', gulp.series('build', watch));

// Zip task: copy and compress into zip
gulp.task('zip', zip);

// Build emails, then send to EMAIL
gulp.task('mail',
	gulp.series(creds, aws, mail));
