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

## Contributing 

The project is in maintenance mode (see badge above), I cannot full maintain it anymore : 
- ✔ for a bug : feel free to create an [issue](https://github.com/glae/garelaplusproche.fr/issues)
- ✋ enhancement : please fork this repo.

## Data sources

There are two inputs: 

- train stations list: https://ressources.data.sncf.com/explore/dataset/referentiel-gares-voyageurs/ (minimized in [source code](https://github.com/glae/garelaplusproche.fr/blob/master/main.js#L1) with some [`jq` commands](https://github.com/glae/lagarelaplusproche.fr/blob/master/some_useful_commands_to_minimize_stations_file.sh))
- addresses/cities search API: https://adresse.data.gouv.fr/api

Two outputs: 

- map: http://leafletjs.com/ (and [OpenStreetMap](http://openstreetmap.org))
- to buy tickets: https://www.trainline.com/ (an alternative to https://www.sncf-connect.com/)

## Motivations

I was in vacation in the french coutryside on 10/09/2017. I had to drive a friend to the nearest train station, I fought on the web several minutes to get the right information. 

I wish it could have been easier. That's why I created this simple website.

If you can read french you can get a longer explanation [here](README-motivations-fr.md).
