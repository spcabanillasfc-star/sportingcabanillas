// =========================================================
// SPORTING CABANILLAS
// Global JavaScript
// =========================================================
//
// Funciones:
//
// - Menú móvil
// - Navegación activa
// - Año automático del footer
// - Patrocinadores destacados en Home
// - Página de patrocinadores
// - Próximo partido
// - Último resultado
// - Equipos en Home
// - Carruseles de imágenes del Club
//
// =========================================================


document.addEventListener("DOMContentLoaded", async () => {

    await loadComponents();

    initMobileNavigation();
    initCurrentPageNavigation();
    initCurrentYear();

    renderFeaturedSponsors();
    renderSponsorsPage();

    renderFeaturedMatch();
    renderLatestResult();

    renderHomeTeams();

    initClubCarousels();
});

/* =========================================================
   COMPONENTS
   ========================================================= */

async function loadComponents() {
    const components =
        document.querySelectorAll(
            "[data-component]"
        );

    if (!components.length) {
        return;
    }

    for (const element of components) {

        const componentName =
            element.dataset.component;

        if (!componentName) {
            continue;
        }

        try {

            const response =
                await fetch(
                    `components/${componentName}.html`
                );

            if (!response.ok) {
                throw new Error(
                    `HTTP ${response.status}`
                );
            }

            element.innerHTML =
                await response.text();

        } catch (error) {

            console.error(
                `Error cargando el componente "${componentName}":`,
                error
            );
        }
    }
}


/* =========================================================
   MOBILE NAVIGATION
   ========================================================= */

function initMobileNavigation() {
    const menuToggle = document.querySelector(".menu-toggle");
    const mobileNavigation = document.querySelector(".mobile-navigation");

    if (!menuToggle || !mobileNavigation) {
        return;
    }

    const mobileLinks =
        mobileNavigation.querySelectorAll("a");


    const openMenu = () => {
        menuToggle.classList.add("is-active");
        mobileNavigation.classList.add("is-open");

        menuToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        menuToggle.setAttribute(
            "aria-label",
            "Cerrar menú"
        );

        mobileNavigation.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.classList.add("menu-open");
    };


    const closeMenu = () => {
        menuToggle.classList.remove("is-active");
        mobileNavigation.classList.remove("is-open");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        menuToggle.setAttribute(
            "aria-label",
            "Abrir menú"
        );

        mobileNavigation.setAttribute(
            "aria-hidden",
            "true"
        );

        document.body.classList.remove("menu-open");
    };


    menuToggle.addEventListener("click", () => {
        const isOpen =
            menuToggle.classList.contains("is-active");

        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });


    mobileLinks.forEach((link) => {
        link.addEventListener("click", closeMenu);
    });


    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });


    document.addEventListener("click", (event) => {
        const clickedInsideNavigation =
            mobileNavigation.contains(event.target);

        const clickedToggle =
            menuToggle.contains(event.target);

        if (
            mobileNavigation.classList.contains("is-open") &&
            !clickedInsideNavigation &&
            !clickedToggle
        ) {
            closeMenu();
        }
    });


    window.addEventListener("resize", () => {
        if (window.innerWidth > 960) {
            closeMenu();
        }
    });
}


/* =========================================================
   CURRENT PAGE NAVIGATION
   ========================================================= */

function initCurrentPageNavigation() {
    const currentPage =
        getCurrentPage();

    if (!currentPage) {
        return;
    }

    const navigationLinks =
        document.querySelectorAll(
            "[data-page]"
        );


    navigationLinks.forEach((link) => {

        const linkPage =
            link.dataset.page;

        const isCurrent =
            linkPage === currentPage;


        link.classList.toggle(
            "is-active",
            isCurrent
        );


        if (isCurrent) {

            link.setAttribute(
                "aria-current",
                "page"
            );

        } else {

            link.removeAttribute(
                "aria-current"
            );
        }
    });
}


/**
 * Detects the logical current page.
 *
 * @returns {string|null}
 */
function getCurrentPage() {

    const pathname =
        window.location.pathname
            .toLowerCase();


    let fileName =
        pathname
            .split("/")
            .filter(Boolean)
            .pop() || "";


    if (
        fileName === "" ||
        fileName === "index" ||
        fileName === "index.html"
    ) {
        return "inicio";
    }


    if (
        fileName === "club" ||
        fileName === "club.html"
    ) {
        return "club";
    }


    if (
        fileName === "equipos" ||
        fileName === "equipos.html"
    ) {
        return "equipos";
    }


    if (
        fileName === "partidos" ||
        fileName === "partidos.html"
    ) {
        return "partidos";
    }


    if (
        fileName === "clasificacion" ||
        fileName === "clasificacion.html"
    ) {
        return "clasificacion";
    }


    if (
        fileName === "patrocinadores" ||
        fileName === "patrocinadores.html"
    ) {
        return "patrocinadores";
    }


    if (
        fileName === "patrocinador" ||
        fileName === "patrocinador.html"
    ) {
        return "patrocinador";
    }


    if (
        fileName === "contacto" ||
        fileName === "contacto.html"
    ) {
        return "contacto";
    }


    const teamPages = [
        "primer-equipo",
        "primer-equipo.html",

        "filial-promesas",
        "filial-promesas.html",

        "primer-equipo-fem",
        "primer-equipo-fem.html",

        "juvenil-nacional",
        "juvenil-nacional.html",

        "juvenil-provincial",
        "juvenil-provincial.html",

        "escuelas",
        "escuelas.html"
    ];


    if (
        teamPages.includes(fileName)
    ) {
        return "equipos";
    }


    return null;
}


/* =========================================================
   CURRENT YEAR
   ========================================================= */

function initCurrentYear() {
    const yearElements =
        document.querySelectorAll(
            "[data-current-year]"
        );


    if (!yearElements.length) {
        return;
    }


    const currentYear =
        new Date().getFullYear();


    yearElements.forEach((element) => {
        element.textContent =
            currentYear;
    });
}


/* =========================================================
   FEATURED SPONSORS — HOME
   ========================================================= */

/**
 * Creates the static sponsor strip shown on Home.
 *
 * Only the three current official sponsors are displayed.
 */
function renderFeaturedSponsors() {
    const containers =
        document.querySelectorAll(
            '[data-sponsors="featured"]'
        );


    if (!containers.length) {
        return;
    }


    if (
        typeof mainSponsorsData === "undefined" ||
        !Array.isArray(mainSponsorsData) ||
        !mainSponsorsData.length
    ) {
        return;
    }


    const featuredSponsorNames = [
        "JESTHISA",
        "LOGISTA",
        "RPM DEALER"
    ];


    const featuredSponsors =
        mainSponsorsData
            .filter((sponsor) =>
                featuredSponsorNames.includes(
                    sponsor.name
                )
            )
            .sort(
                (a, b) =>
                    (a.order || 0) -
                    (b.order || 0)
            );


    containers.forEach((container) => {
        createFeaturedSponsors(
            container,
            featuredSponsors
        );
    });
}


/**
 * Creates the static sponsor strip.
 *
 * @param {HTMLElement} container
 * @param {Array} sponsors
 */
function createFeaturedSponsors(
    container,
    sponsors
) {
    container.innerHTML = "";


    const viewport =
        document.createElement("div");

    viewport.className =
        "sponsors-carousel";


    const track =
        document.createElement("div");

    track.className =
        "sponsors-carousel__track";


    sponsors.forEach((sponsor) => {
        const item =
            createSponsorCarouselItem(
                sponsor
            );

        track.appendChild(item);
    });


    /* Copia de los logos para que la tira gire sin cortes en móvil.
       Las copias se ocultan por CSS salvo en esa tira. */
    sponsors.forEach((sponsor) => {
        const clone =
            createSponsorCarouselItem(
                sponsor
            );

        clone.classList.add("is-clone");
        clone.setAttribute("aria-hidden", "true");
        clone.tabIndex = -1;

        track.appendChild(clone);
    });


    viewport.appendChild(track);
    container.appendChild(viewport);
}


/**
 * Creates one sponsor item.
 *
 * @param {Object} sponsor
 * @returns {HTMLAnchorElement}
 */
function createSponsorCarouselItem(sponsor) {
    return createSponsorLink(
        sponsor,
        "sponsor-carousel__item"
    );
}


/* =========================================================
   SPONSORS PAGE
   ========================================================= */

function renderSponsorsPage() {
    const container =
        document.querySelector(
            "[data-sponsors-list]"
        );


    if (!container) {
        return;
    }


    if (
        typeof mainSponsorsData === "undefined"
    ) {
        return;
    }


    const orderedSponsors =
        [...mainSponsorsData].sort(
            (a, b) =>
                (a.order || 0) -
                (b.order || 0)
        );


    container.innerHTML = "";


    const mainSection =
        createSponsorSection(
            "Patrocinadores oficiales",
            "Empresas y entidades que acompañan al Sporting Cabanillas.",
            orderedSponsors,
            "main"
        );


    container.appendChild(
        mainSection
    );


    if (
        typeof collaboratorsData !== "undefined" &&
        collaboratorsData.length
    ) {
        const collaboratorsSection =
            createSponsorSection(
                "Colaboradores",
                "Empresas y entidades que apoyan al club.",
                collaboratorsData,
                "collaborators"
            );


        container.appendChild(
            collaboratorsSection
        );
    }
}


/**
 * Creates one sponsor section.
 *
 * @param {string} title
 * @param {string} description
 * @param {Array} sponsors
 * @param {string} type
 * @returns {HTMLElement}
 */
function createSponsorSection(
    title,
    description,
    sponsors,
    type
) {
    const section =
        document.createElement("section");


    section.className =
        `sponsors-page-section sponsors-page-section--${type}`;


    const header =
        document.createElement("div");


    header.className =
        "sponsors-page-section__header";


    const eyebrow =
        document.createElement("span");


    eyebrow.className =
        "section-header__eyebrow";


    eyebrow.textContent =
        type === "main"
            ? "Patrocinio"
            : "Colaboración";


    const heading =
        document.createElement("h2");


    heading.className =
        "sponsors-page-section__title";


    heading.textContent =
        title;


    const text =
        document.createElement("p");


    text.className =
        "sponsors-page-section__description";


    text.textContent =
        description;


    header.appendChild(
        eyebrow
    );

    header.appendChild(
        heading
    );

    header.appendChild(
        text
    );


    const grid =
        document.createElement("div");


    grid.className =
        type === "main"
            ? "sponsors-main-grid"
            : "sponsors-collaborators-grid";


    sponsors.forEach((sponsor) => {
        grid.appendChild(
            createSponsorCard(
                sponsor,
                type
            )
        );
    });


    section.appendChild(
        header
    );

    section.appendChild(
        grid
    );


    return section;
}


/**
 * Creates one sponsor card.
 *
 * @param {Object} sponsor
 * @param {string} type
 * @returns {HTMLAnchorElement}
 */
function createSponsorCard(
    sponsor,
    type
) {
    const link =
        createSponsorLink(
            sponsor,
            `sponsor-card sponsor-card--${type}`
        );


    const visual =
        document.createElement("div");


    visual.className =
        "sponsor-card__visual";


    if (sponsor.logo) {
        const image =
            document.createElement("img");


        image.src =
            sponsor.logo;


        image.alt =
            sponsor.name;


        image.loading =
            "lazy";


        image.width = 300;
        image.height = 150;


        image.addEventListener(
            "error",
            () => {
                visual.replaceChildren(
                    createSponsorPlaceholder(
                        sponsor.name
                    )
                );
            },
            { once: true }
        );


        visual.appendChild(
            image
        );

    } else {
        visual.appendChild(
            createSponsorPlaceholder(
                sponsor.name
            )
        );
    }


    const content =
        document.createElement("div");


    content.className =
        "sponsor-card__content";


    const category =
        document.createElement("span");


    category.className =
        "sponsor-card__category";


    category.textContent =
        sponsor.category ||
        "PATROCINADOR OFICIAL";


    const name =
        document.createElement("h3");


    name.className =
        "sponsor-card__name";


    name.textContent =
        sponsor.name;


    const arrow =
        document.createElement("span");


    arrow.className =
        "sponsor-card__arrow";


    arrow.setAttribute(
        "aria-hidden",
        "true"
    );


    arrow.textContent =
        "↗";


    content.appendChild(
        category
    );

    content.appendChild(
        name
    );

    content.appendChild(
        arrow
    );


    link.appendChild(
        visual
    );

    link.appendChild(
        content
    );


    return link;
}


/* =========================================================
   SPONSOR LINK
   ========================================================= */

/**
 * Creates a link for a sponsor.
 *
 * @param {Object} sponsor
 * @param {string} className
 * @returns {HTMLAnchorElement}
 */
function createSponsorLink(
    sponsor,
    className
) {
    const link =
        document.createElement("a");


    link.className =
        className;


    link.href =
        sponsor.url || "#";


    link.setAttribute(
        "aria-label",
        `Visitar la web de ${sponsor.name}`
    );


    if (
        sponsor.url &&
        sponsor.url !== "#"
    ) {
        link.target =
            "_blank";

        link.rel =
            "noopener noreferrer";
    }


    if (
        className ===
        "sponsor-carousel__item"
    ) {
        if (sponsor.logo) {
            const image =
                document.createElement("img");


            image.src =
                sponsor.logo;


            image.alt =
                sponsor.name;


            image.loading =
                "lazy";


            image.width = 130;
            image.height = 38;


            image.addEventListener(
                "error",
                () => {
                    link.replaceChildren(
                        createSponsorPlaceholder(
                            sponsor.name
                        )
                    );
                },
                { once: true }
            );


            link.appendChild(
                image
            );

        } else {
            link.appendChild(
                createSponsorPlaceholder(
                    sponsor.name
                )
            );
        }
    }


    return link;
}


/* =========================================================
   SPONSOR PLACEHOLDER
   ========================================================= */

function createSponsorPlaceholder(name) {
    const placeholder =
        document.createElement("span");


    placeholder.className =
        "sponsor-item__placeholder";


    placeholder.textContent =
        name;


    return placeholder;
}


/* =========================================================
   FEATURED MATCH
   ========================================================= */

function renderFeaturedMatch() {
    const matchContainer =
        document.querySelector(
            "[data-featured-match]"
        );


    if (!matchContainer) {
        return;
    }


    if (
        typeof matchesData === "undefined" ||
        !Array.isArray(matchesData) ||
        !matchesData.length
    ) {
        return;
    }


    const match =
        typeof getNextMatch === "function"
            ? getNextMatch()
            : matchesData.find(
                (item) =>
                    item.status ===
                    "PRÓXIMO PARTIDO"
            );


    if (!match) {
        return;
    }


    const competitionElement =
        matchContainer.querySelector(
            ".match-card__competition"
        );


    if (competitionElement) {
        competitionElement.textContent =
            match.competition ||
            "COMPETICIÓN";
    }


    const statusElement =
        matchContainer.querySelector(
            ".match-card__status"
        );


    if (statusElement) {
        statusElement.textContent =
            match.status ||
            "PRÓXIMO PARTIDO";
    }


    const sides =
        getMatchSides(match);


    const homeTeamElement =
        matchContainer.querySelector(
            ".match-team--home .match-team__name"
        );


    if (homeTeamElement) {
        homeTeamElement.textContent =
            sides.homeTeam ||
            "SPORTING CABANILLAS";
    }


    const awayTeamElement =
        matchContainer.querySelector(
            ".match-team--away .match-team__name"
        );


    if (awayTeamElement) {
        awayTeamElement.textContent =
            sides.awayTeam ||
            "PRÓXIMO RIVAL";
    }


    setMatchCrest(
        matchContainer.querySelector(
            ".match-team--home"
        ),
        sides.homeCrest,
        sides.homeTeam
    );


    setMatchCrest(
        matchContainer.querySelector(
            ".match-team--away"
        ),
        sides.awayCrest,
        sides.awayTeam
    );


    const metaItems =
        matchContainer.querySelectorAll(
            ".match-card__meta-item"
        );


    if (metaItems.length >= 3) {
        setMatchMeta(
            metaItems[0],
            "Fecha:",
            match.date || "FECHA"
        );


        setMatchMeta(
            metaItems[1],
            "Hora:",
            match.time || "HORA"
        );


        setMatchMeta(
            metaItems[2],
            "Campo:",
            match.venue || "CAMPO"
        );
    }
}


/**
 * Works out who goes on the left (home) and on the right (away).
 *
 * Recommended format:
 *   rival, rivalCrest and isHome
 *   (true = Sporting plays at home, false = Sporting plays away,
 *   so the rival goes on the left).
 *
 * The old format (homeTeam, awayTeam, homeCrest, awayCrest)
 * is still supported.
 *
 * @param {Object} match
 * @returns {Object}
 */
function getMatchSides(match) {
    if (!match.rival) {
        return {
            homeTeam: match.homeTeam,
            awayTeam: match.awayTeam,
            homeCrest: match.homeCrest,
            awayCrest: match.awayCrest
        };
    }


    const club = {
        name: "SPORTING CABANILLAS",
        crest:
            (
                typeof siteConfig !== "undefined" &&
                siteConfig.crest
            ) ||
            "assets/images/club/escudo.png"
    };


    const rival = {
        name: match.rival,
        crest: match.rivalCrest
    };


    const [home, away] =
        match.isHome === false
            ? [rival, club]
            : [club, rival];


    return {
        homeTeam: home.name,
        awayTeam: away.name,
        homeCrest: home.crest,
        awayCrest: away.crest
    };
}


/**
 * Shows a team crest inside a match team block.
 * Without a crest, a placeholder is shown instead.
 *
 * @param {HTMLElement|null} teamElement
 * @param {string} crestUrl
 * @param {string} teamName
 */
function setMatchCrest(
    teamElement,
    crestUrl,
    teamName
) {
    if (!teamElement) {
        return;
    }


    const existingCrest =
        teamElement.querySelector(
            ".match-team__crest"
        );


    let crest;


    if (
        crestUrl &&
        crestUrl !== "#"
    ) {
        crest =
            document.createElement("img");

        crest.className =
            "match-team__crest";

        crest.src =
            crestUrl;

        crest.alt =
            `Escudo del ${teamName}`;

        crest.width = 82;
        crest.height = 82;

    } else {
        crest =
            document.createElement("div");

        crest.className =
            "image-placeholder match-team__crest";

        crest.setAttribute(
            "aria-label",
            `Escudo del ${teamName}`
        );

        const label =
            document.createElement("span");

        label.textContent =
            "Escudo";

        crest.appendChild(
            label
        );
    }


    if (existingCrest) {
        existingCrest.replaceWith(
            crest
        );
    } else {
        teamElement.prepend(
            crest
        );
    }
}


/**
 * Sets a match metadata item.
 *
 * @param {HTMLElement} element
 * @param {string} label
 * @param {string} value
 */
function setMatchMeta(
    element,
    label,
    value
) {
    element.replaceChildren();


    const strong =
        document.createElement("strong");


    strong.textContent =
        label;


    element.appendChild(
        strong
    );


    element.append(
        ` ${value}`
    );
}


/* =========================================================
   LATEST RESULT
   ========================================================= */

function renderLatestResult() {
    const resultContainer =
        document.querySelector(
            "[data-latest-result]"
        );


    if (!resultContainer) {
        return;
    }


    if (
        typeof matchesData === "undefined" ||
        !Array.isArray(matchesData) ||
        !matchesData.length
    ) {
        return;
    }


    const result =
        typeof getLatestResult === "function"
            ? getLatestResult()
            : matchesData.find(
                (item) =>
                    item.status ===
                    "RESULTADO"
            );


    if (!result) {
        return;
    }


    const competitionElement =
        resultContainer.querySelector(
            ".result-feature__competition"
        );


    if (competitionElement) {
        competitionElement.textContent =
            result.competition ||
            "COMPETICIÓN";
    }


    const teamElements =
        resultContainer.querySelectorAll(
            ".result-feature__team span"
        );


    if (teamElements.length >= 2) {
        teamElements[0].textContent =
            result.homeTeam ||
            "SPORTING CABANILLAS";


        teamElements[1].textContent =
            result.awayTeam ||
            "RIVAL";
    }


    const scoreElement =
        resultContainer.querySelector(
            ".result-feature__score > span"
        );


    if (scoreElement) {
        scoreElement.textContent =
            result.result ||
            "—";
    }


    const metaElements =
        resultContainer.querySelectorAll(
            ".result-feature__meta span"
        );


    if (metaElements.length >= 2) {
        metaElements[0].textContent =
            result.date ||
            "FECHA";


        metaElements[1].textContent =
            result.venue ||
            "CAMPO";
    }


    const homeCrest =
        resultContainer.querySelector(
            ".result-feature__team:first-child img"
        );


    if (
        homeCrest &&
        result.homeCrest
    ) {
        homeCrest.src =
            result.homeCrest;
    }


    const awayTeam =
        resultContainer.querySelector(
            ".result-feature__team:last-child"
        );


    if (awayTeam) {
        const placeholder =
            awayTeam.querySelector(
                ".result-feature__crest"
            );


        if (
            result.awayCrest &&
            result.awayCrest !== "#"
        ) {
            const image =
                document.createElement("img");


            image.className =
                "result-feature__crest";


            image.src =
                result.awayCrest;


            image.alt =
                `Escudo del ${result.awayTeam}`;


            image.width = 68;
            image.height = 68;


            if (placeholder) {
                placeholder.replaceWith(
                    image
                );
            } else {
                awayTeam.prepend(
                    image
                );
            }
        }
    }
}


/* =========================================================
   HOME TEAMS
   ========================================================= */

/**
 * Renders the teams shown on the Home page.
 *
 * Every team card links directly to its own page.
 */
function renderHomeTeams() {
    const containers =
        document.querySelectorAll(
            '[data-teams-list="home"]'
        );


    if (!containers.length) {
        return;
    }


    if (
        typeof teamsData === "undefined" ||
        !Array.isArray(teamsData)
    ) {
        return;
    }


    containers.forEach((container) => {
        container.innerHTML = "";


        teamsData.forEach((team) => {
            const card =
                createTeamCard(team);


            container.appendChild(
                card
            );
        });
    });
}


/**
 * Creates a Home team card.
 *
 * @param {Object} team
 * @returns {HTMLElement}
 */
function createTeamCard(team) {
    const article =
        document.createElement("article");


    article.className =
        "team-card";


    /* -----------------------------------------------------
       IMAGE
       ----------------------------------------------------- */

    const imageWrapper =
        document.createElement("div");


    imageWrapper.className =
        "team-card__image";


    if (team.image) {
        const image =
            document.createElement("img");


        image.src =
            team.image;


        image.alt =
            `Imagen del ${team.name}`;


        image.loading =
            "lazy";


        image.width = 640;
        image.height = 480;


        image.addEventListener(
            "error",
            () => {
                imageWrapper.replaceChildren(
                    createImagePlaceholder(
                        "FOTO DEL EQUIPO PENDIENTE"
                    )
                );
            },
            { once: true }
        );


        imageWrapper.appendChild(
            image
        );

    } else {
        imageWrapper.appendChild(
            createImagePlaceholder(
                "FOTO DEL EQUIPO PENDIENTE"
            )
        );
    }


    /* -----------------------------------------------------
       OVERLAY
       ----------------------------------------------------- */

    const overlay =
        document.createElement("div");


    overlay.className =
        "team-card__overlay";


    overlay.setAttribute(
        "aria-hidden",
        "true"
    );


    /* -----------------------------------------------------
       CONTENT
       ----------------------------------------------------- */

    const content =
        document.createElement("div");


    content.className =
        "team-card__content";


    const category =
        document.createElement("span");


    category.className =
        "team-card__category";


    category.textContent =
        team.category ||
        "CATEGORÍA PENDIENTE";


    const title =
        document.createElement("h3");


    title.className =
        "team-card__title";


    title.textContent =
        team.name ||
        "EQUIPO";


    const link =
        document.createElement("a");


    link.className =
        "text-link team-card__link";


    link.href =
        getTeamPageUrl(team);


    link.textContent =
        "Ver equipo";


    content.appendChild(
        category
    );

    content.appendChild(
        title
    );

    content.appendChild(
        link
    );


    article.appendChild(
        imageWrapper
    );

    article.appendChild(
        overlay
    );

    article.appendChild(
        content
    );


    return article;
}


/**
 * Returns the page URL for a team.
 *
 * @param {Object} team
 * @returns {string}
 */
function getTeamPageUrl(team) {
    const teamPages = {
        "primer-equipo":
            "primer-equipo.html",

        "filial-promesas":
            "filial-promesas.html",

        "primer-equipo-femenino":
            "primer-equipo-fem.html",

        "juvenil-nacional":
            "juvenil-nacional.html",

        "juvenil-provincial":
            "juvenil-provincial.html",

        "escuelas":
            "escuelas.html"
    };


    return teamPages[team.id] ||
        "equipos.html";
}


/* =========================================================
   IMAGE PLACEHOLDER
   ========================================================= */

function createImagePlaceholder(label) {
    const placeholder =
        document.createElement("div");


    placeholder.className =
        "image-placeholder";


    const text =
        document.createElement("span");


    text.textContent =
        label;


    placeholder.appendChild(
        text
    );


    return placeholder;
}


/* =========================================================
   CLUB CAROUSELS
   ========================================================= */

function initClubCarousels() {
    const carousels =
        document.querySelectorAll("[data-carousel]");

    if (!carousels.length) {
        return;
    }

    carousels.forEach((carousel) => {
        initClubCarousel(carousel);
    });
}


function initClubCarousel(carousel) {
    const slides =
        Array.from(
            carousel.querySelectorAll(
                ".club-carousel__slide"
            )
        );

    const dots =
        Array.from(
            carousel.querySelectorAll(
                ".club-carousel__dot"
            )
        );

    const previousButton =
        carousel.querySelector(
            "[data-carousel-prev]"
        );

    const nextButton =
        carousel.querySelector(
            "[data-carousel-next]"
        );

    const counter =
        carousel.querySelector(
            ".club-carousel__counter"
        );

    if (slides.length <= 1) {
        return;
    }

    let currentIndex = 0;
    let timer = null;

    const interval =
        Number(
            carousel.dataset.carouselInterval
        ) || 5000;

    const prefersReducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );


    const updateCarousel = () => {

        slides.forEach((slide, index) => {

            const active =
                index === currentIndex;

            slide.classList.toggle(
                "is-active",
                active
            );

            slide.setAttribute(
                "aria-hidden",
                String(!active)
            );
        });


        dots.forEach((dot, index) => {

            const active =
                index === currentIndex;

            dot.classList.toggle(
                "is-active",
                active
            );

            dot.setAttribute(
                "aria-selected",
                String(active)
            );
        });


        if (counter) {

            const current =
                String(
                    currentIndex + 1
                ).padStart(2, "0");

            const total =
                String(
                    slides.length
                ).padStart(2, "0");

            counter.textContent =
                `${current} / ${total}`;
        }
    };


    const goToSlide = (index) => {

        currentIndex =
            (index + slides.length) %
            slides.length;

        updateCarousel();
    };


    const nextSlide = () => {
        goToSlide(
            currentIndex + 1
        );
    };


    const previousSlide = () => {
        goToSlide(
            currentIndex - 1
        );
    };


    const stopAutoplay = () => {

        if (!timer) {
            return;
        }

        window.clearInterval(timer);
        timer = null;
    };


    const startAutoplay = () => {

        if (prefersReducedMotion.matches) {
            return;
        }

        stopAutoplay();

        timer =
            window.setInterval(
                nextSlide,
                interval
            );
    };


    if (previousButton) {

        previousButton.addEventListener(
            "click",
            () => {
                previousSlide();
                startAutoplay();
            }
        );
    }


    if (nextButton) {

        nextButton.addEventListener(
            "click",
            () => {
                nextSlide();
                startAutoplay();
            }
        );
    }


    dots.forEach((dot, index) => {

        dot.addEventListener(
            "click",
            () => {
                goToSlide(index);
                startAutoplay();
            }
        );
    });


    carousel.addEventListener(
        "mouseenter",
        stopAutoplay
    );


    carousel.addEventListener(
        "mouseleave",
        startAutoplay
    );


    carousel.addEventListener(
        "focusin",
        stopAutoplay
    );


    carousel.addEventListener(
        "focusout",
        (event) => {

            if (
                !carousel.contains(
                    event.relatedTarget
                )
            ) {
                startAutoplay();
            }
        }
    );


    carousel.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key ===
                "ArrowLeft"
            ) {
                event.preventDefault();

                previousSlide();
                startAutoplay();
            }


            if (
                event.key ===
                "ArrowRight"
            ) {
                event.preventDefault();

                nextSlide();
                startAutoplay();
            }
        }
    );


    prefersReducedMotion.addEventListener(
        "change",
        (event) => {

            if (event.matches) {
                stopAutoplay();
            } else {
                startAutoplay();
            }
        }
    );


    updateCarousel();
    startAutoplay();
}
