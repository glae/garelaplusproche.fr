# Gare la plus proche

![Maintenance mode](https://img.shields.io/badge/status-maintenance%20mode-orange?style=flat-square)

Find the nearest train station from the train network in France (SNCF).

Available on: http://www.garelaplusproche.fr

The interface uses French when your browser language is French, and English otherwise.

Thanks to [laurencebeillaux](https://github.com/laurencebeillaux) who created all the website UI/UX.

## Run 

```
npm install 
npm start
```
Note : tested with Node 26.x. 

## Tests 

```
npm test
```

## Publishing

In project requests, these shortcuts mean:

- **"pousse"**: stage only the relevant changes with `git add`, commit them, then push the commit(s) to the current branch. Do not deploy unless also asked; preserve unrelated work and never stage deployment credentials.
- **"déploie"**: run `python deploy.py` to update the footer `<time>` in `index.html` to the current local ISO 8601 date and time, including the UTC offset, then deploy the top-level `.html`, `.js`, `.css`, `.svg`, and `.png` files over SFTP using local `.ftp-deploy.conf` credentials. Preserve the remote `oiseaux-jardins` directory.

Never commit or expose deployment credentials.

To configure SFTP, copy `.ftp-deploy.conf.template` to `.ftp-deploy.conf` and replace
the example host, username, and password with your own. The real `.ftp-deploy.conf`
is ignored by Git; keep credentials only in that local file.

Install the optional SFTP dependency with `python -m pip install -r requirements-deploy.txt`.
Run `python deploy.py --test` to verify SFTP upload and read-back without changing the site,
or `python deploy.py` to update the publication time and deploy the top-level site files.
The deployment uses SFTP on port 22, verifies the server against the local SSH `known_hosts`,
and uploads into the account-relative `www` directory without deleting remote files.

## Contributing 

The project is in maintenance mode (see badge above), I cannot full maintain it anymore : 
- ✔ for a bug : feel free to create an [issue](https://github.com/glae/garelaplusproche.fr/issues)
- ✋ enhancement : please fork this repo.

## Data sources

There are two inputs: 

- train stations list: https://ressources.data.sncf.com/explore/dataset/referentiel-gares-voyageurs/ (minimized in [source code](https://github.com/glae/garelaplusproche.fr/blob/master/main.js#L1) with some [`jq` commands](https://github.com/glae/lagarelaplusproche.fr/blob/master/some_useful_commands_to_minimize_stations_file.sh))
  - the ["map" version](https://data.sncf.com/explore/dataset/gares-de-voyageurs/map/?disjunctive.segment_drg&location=6,47.19718,2.69165&basemap=jawg.transports) can look like the website itself
- addresses/cities search API: https://adresse.data.gouv.fr/api

Two outputs: 

- map: http://leafletjs.com/ (and [OpenStreetMap](http://openstreetmap.org))
- to buy tickets: https://www.trainline.com/ (an alternative to https://www.sncf-connect.com/)

## Motivations

I was in vacation in the french coutryside on 10/09/2017. I had to drive a friend to the nearest train station, I fought on the web several minutes to get the right information. 

I wish it could have been easier. That's why I created this simple website.

If you can read french you can get a longer explanation [here](README-motivations-fr.md).
