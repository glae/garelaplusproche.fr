var map;
var lastProposedCities = [];
var language = (navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en';
var translations = {
    fr: {
        pageTitle: 'Gare la plus proche',
        headingFirst: 'Trouvez la gare',
        headingSecond: 'la plus proche',
        share: '📋🔗 Copier/partager ce résultat',
        geolocationMobile: 'Activez votre géolocalisation et cliquez sur ce bouton :',
        geolocationDesktop: 'Pour trouver la gare la plus proche, cliquez sur ce bouton :',
        or: 'ou',
        cityPrompt: 'saisissez et sélectionnez votre commune :',
        cityPlaceholder: 'Commune de France',
        disclaimer: "Ce site n'est ni affilié à la SNCF ni à trainline |",
        sourceCode: 'Code source sur GitHub',
        copied: 'Lien copié dans le presse-papier !',
        locationWarning: "Si rien ne se passe, c'est peut-être que vous n'avez pas accepté la géolocalisation.",
        yourPosition: 'Votre position',
        trainline: 'Partir avec trainline',
        stationsFound: 'Voici les gares trouvées :',
        moreStations: "et d'autres encore..."
    },
    en: {
        pageTitle: 'Nearest train station',
        headingFirst: 'Find the nearest',
        headingSecond: 'train station',
        share: '📋🔗 Copy/share this result',
        geolocationMobile: 'Enable location services and click this button:',
        geolocationDesktop: 'Find the nearest train station by clicking this button:',
        or: 'or',
        cityPrompt: 'enter and select your town:',
        cityPlaceholder: 'Town in France',
        disclaimer: 'This website is not affiliated with SNCF or Trainline |',
        sourceCode: 'Source code on GitHub',
        copied: 'Link copied to clipboard!',
        locationWarning: 'If nothing happens, you may not have allowed location access.',
        yourPosition: 'Your location',
        trainline: 'Book with Trainline',
        stationsFound: 'Nearby train stations:',
        moreStations: 'and more...'
    }
};
var text = translations[language];
document.documentElement.lang = language;
document.title = text.pageTitle;
document.querySelectorAll('[data-i18n]').forEach(function (element) {
    element.textContent = text[element.dataset.i18n];
});
document.getElementById('station-search-container-by-city-input').placeholder = text.cityPlaceholder;
checkUrlParams();
initSearchByCityInput();

function copyLink() {
    navigator.clipboard.writeText(window.location.href);
    document.getElementById('copied').innerText = text.copied;
}

function initSearchByCityInput() {
    const input = document.getElementById("station-search-container-by-city-input");
    input.addEventListener("input", function (e) {
        function onAPIResultComplete(proposals) {
            const cities = document.getElementById('filtered-cities');
            cities.innerHTML = "";
            lastProposedCities = proposals;
            proposals.forEach(
                function (city) {
                    var option = document.createElement('option');
                    option.value = city.label;
                    cities.appendChild(option);
                });
        }
        document.getElementById("error-city").innerHTML = '';
        createProposals(input.value, onAPIResultComplete);
    });
}

function checkUrlParams() {
    var params = new URLSearchParams(window.location.search);
    if (params.has('lat') && params.has('long')) {
        const lat = parseFloat(params.get('lat'));
        const long = parseFloat(params.get('long'));
        searchByCoords(lat, long);
    }
}

function hideSearchFields() {
    document.getElementById("search-btn-container").className += 'active-button';
    document.getElementById("train-station").className += 'loader';
    document.getElementById("stations").className += "station-element";
    document.getElementById("station-search-container-by-city").className += 'active-button';
}

function searchByGeolocation() {
    hideSearchFields();
    var warning = document.createElement("p");
    warning.innerText = text.locationWarning;
    setTimeout(function () {
        document.getElementById("trainLoader-buttonSearch-container").appendChild(warning);
    }, 6000);
    var geoSuccess = function (p) {
        const userLat = p.coords.latitude;
        const userLong = p.coords.longitude;
        search(userLat, userLong);
    };
    navigator.geolocation.getCurrentPosition(geoSuccess);
}

function searchByCity() {
    console.log("searchByCity")
    const cityInput = document.getElementById("station-search-container-by-city-input").value;
    console.log(cityInput);
    const selectedCity = lastProposedCities.filter(u => u.label == cityInput.trim())[0];
    console.log(selectedCity);
    if (selectedCity) {
        hideSearchFields();
        search(selectedCity.lat, selectedCity.lon, selectedCity.label);
    }
}

function searchByCoords(userLat, userLong) {
    hideSearchFields();
    search(userLat, userLong);
}

function search(userLat, userLong, positionLabel = text.yourPosition) {
    if (window.location.search === '') {
        history.replaceState(null, '', `/?lat=${userLat}&long=${userLong}`);
    }
    var mapContainerElement = document.getElementById('mapcontainer');
    mapContainerElement.innerHTML = "<div id='mapid'></div>";
    mapContainerElement.className += "map-container-element";
    map = L.map('mapid').setView([userLat, userLong], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    const foundStations = findNearestStations(stations, userLat, userLong);
    var trainIcon = new L.Icon({
        iconUrl: './img/tchou.png',
        iconSize: [40, 40]
    });
    var homeIcon = new L.Icon({
        iconUrl: './img/yourPosition.png',
        iconSize: [40, 51]
    });
    foundStations.forEach(function (e) {
        L.marker([latitude(e), longitude(e)], {
            icon: trainIcon
        }).addTo(map).bindPopup("<p style='font-size:150%'>" +
            "<a target='_blank' style='color: #D35400; text-decoration: none;' href='https://www.openstreetmap.org/?mlat=" + latitude(e) + "&mlon=" + longitude(e) + "'>" + stationName(e) + "</a>" +
            "<br><a href='https://www.trainline.fr/search/" + encodeURI(stationName(e).replace(/'/g, "%27")) + "/' target='_blank' style='color: #D35400; font-weight: 700; text-decoration: none;'>" + text.trainline + "</a>" +
            "<br>" +
            "</p>"
        );
    });
    L.marker([userLat, userLong], {
        icon: homeIcon
    }).addTo(map).bindPopup('<p style="font-size:150%">' + positionLabel + '</p>');
    var showedStations;
    var others = ""
    if (foundStations.length >= 24) {
        showedStations = foundStations.slice(0, 23);
        others = "<li><b>" + text.moreStations + "<b></li>"
    } else {
        showedStations = foundStations;
    }
    stationsHtml = document.getElementById('stations');
    stationsHtml.innerHTML = '' +
        '<h2><a href="/">🏠</a> ' + text.stationsFound + '</h2><ul>' +
        showedStations.map(gare => '<li>' + stationName(gare) + '</li>').join('') +
        others + '</ul>';
    document.getElementById("share-link").style.visibility = 'visible';
    var mobileHeaderTitle = document.getElementById("header");
    mobileHeaderTitle.className += "mobile";
}
