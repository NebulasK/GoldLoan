/* ============================================================
   GLOBAL VARIABLES
============================================================ */
let allSites = [];
let currentCategory = "all";

/* ============================================================
   DOCUMENT READY
============================================================ */

$(document).ready(function () {

    bindEvents();
    loadSiteDashboard();
});

$("#clientDropdown").change(function () {

    $("#totalSites").text(0);

    $("#onlineSites").text(0);

    $("#offlineSites").text(0);

    $("#totalAlerts").text(0);

    bindEvents();
    loadSiteDashboard();

});

/* ============================================================
   BIND EVENTS
============================================================ */

function bindEvents() {
    /* ========================================================
       CATEGORY FILTER
    ======================================================== */

    $(document).on("click", ".filter-btn", function () {
        $(".filter-btn").removeClass("active");
        $(this).addClass("active");
        currentCategory = String($(this).data("category") || "all").toLowerCase();
        filterSites();
    });

    /* ========================================================
       SEARCH
    ======================================================== */

    $(document).on("input", "#siteSearch", function () {
        filterSites();
    }
    );

    /* ========================================================
       REFRESH
    ======================================================== */

    $(document).on("click", "#btnRefresh", function () {
        loadSiteDashboard(true);
    }
    );

    /* ========================================================
       VIEW DETAILS
    ======================================================== */

    $(document).on("click", ".view-site-btn",
        function () {
            const siteName = $(this).attr("data-site") || "";
        }
    );
}

/* ============================================================
   LOAD DASHBOARD
============================================================ */

function loadSiteDashboard(showRefreshAnimation = false) {

    $("#totalSites").text(0);

    $("#onlineSites").text(0);

    $("#offlineSites").text(0);

    $("#totalAlerts").text(0);

    /* --------------------------------------------------------
       SHOW LOADING
    -------------------------------------------------------- */

    $("#dashboardLoading").show();
    $("#siteGrid").hide();
    $("#noSites").hide();

    /* --------------------------------------------------------
       REFRESH ICON
    -------------------------------------------------------- */

    if (showRefreshAnimation) {
        $("#refreshIcon").addClass("spin");
    }

    /* ========================================================
       AJAX
    ======================================================== */

    $.ajax({
        url: "/SiteDashboard/SP_GetSiteDashboard",
        type: "GET",
        cache: false,
        data: {
            t: new Date().getTime(),
            Client: $("#clientDropdown").val()
        },
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"

        },
        /* ====================================================
           SUCCESS
        ==================================================== */

        success: function (response) {
            /* ------------------------------------------------
               RESPONSE VALIDATION
            ------------------------------------------------ */

            if (!response) {
                allSites = [];
                showNoSites("Unable to load site data.");
                return;
            }

            if (response.success !== true) {
                allSites = [];
                showNoSites(response.message || "Unable to load site data.");
                return;
            }

            /* =================================================
               SUMMARY
            ================================================= */

            const summary = response.summary || {};

            $("#totalSites").text(formatNumber(getValue(summary, ["totalSiteCount", "TotalSiteCount"], 0)));

            $("#onlineSites").text(formatNumber(getValue(summary, ["panelOnlineCount", "PanelOnlineCount"], 0)));

            $("#offlineSites").text(formatNumber(getValue(summary, ["panelOfflineCount", "PanelOfflineCount"], 0)));

            $("#totalAlerts").text(formatNumber(getValue(summary, ["totalTodayAlertsCount", "TotalTodayAlertsCount"], 0)));

            /* =================================================
               SITE ARRAY
            ================================================= */

            allSites = Array.isArray(response.sites) ? response.sites : [];

            /* ------------------------------------------------
               NO DATA
            ------------------------------------------------ */

            if (allSites.length === 0) {
                showNoSites("No sites found");
                return;
            }

            /* ------------------------------------------------
               RENDER
            ------------------------------------------------ */

            renderSiteCards(allSites);

            /* ------------------------------------------------
               FILTER
            ------------------------------------------------ */

            filterSites();
        },

        /* ====================================================
           ERROR
        ==================================================== */

        error: function (xhr, status, error) {
            allSites = [];
            showNoSites("Unable to load site dashboard.");
        },


        /* ====================================================
           COMPLETE
        ==================================================== */

        complete: function () {

            $("#dashboardLoading").hide();

            const cardCount = $("#siteGrid .site-card").length;

            if (cardCount > 0) {
                $("#siteGrid").show();
                $("#noSites").hide();
            }
            else {
                $("#siteGrid").hide();
                $("#noSites").show();
            }

            setTimeout(function () {
                $("#refreshIcon").removeClass("spin");
            }, 750);

        }

    });

}


/* ============================================================
   RENDER SITE CARDS
============================================================ */

function renderSiteCards(sites) {
    const grid = $("#siteGrid");

    /* --------------------------------------------------------
       IMPORTANT CHECK
    -------------------------------------------------------- */

    if (grid.length === 0) {
        return;
    }

    /* --------------------------------------------------------
       CLEAR OLD CARDS
    -------------------------------------------------------- */

    grid.empty();

    /* --------------------------------------------------------
       VALIDATE
    -------------------------------------------------------- */

    if (!Array.isArray(sites) || sites.length === 0) {
        return;
    }

    let html = "";

    /* ========================================================
       LOOP SITES
    ======================================================== */

    sites.forEach(
        function (site, index) {

            try {

                /* =================================================
                   SITE VALUES
                ================================================= */

                const siteName = getValue(site, ["siteName", "SiteName", "sitename", "SITE_NAME"], "Unknown Site");

                const panelID = getValue(site, ["panelID", "PanelID", "panelId", "PANEL_ID"], "N/A");

                const dvrIP = getValue(site, ["dvrip", "dvrIP", "DvrIP", "DVRIP"], "N/A");

                const dvrPort = getValue(site, ["dvrPort", "DvrPort", "dvrport", "DVRPORT"], "N/A");

                const lastPanelUpdated = getValue(site, ["lastPanelUpdated", "LastPanelUpdated"], "Not Available");

                const lastAlertDateTime = getValue(site, ["lastAlertDateTime", "LastAlertDateTime"], "No Alert");

                const alertType = getValue(site, ["alertType", "AlertType"], "No Alert");

                const todayAlertCount = Number(getValue(site, ["todayAlertCount", "TodayAlertCount"], 0)) || 0;

                const panelStatus = getValue(site, ["panelStatus", "PanelStatus"], "INACTIVE");

                /* =================================================
                   PANEL STATUS
                ================================================= */

                const normalizedStatus = String(panelStatus).trim().toUpperCase();

                const isOnline = normalizedStatus === "ACTIVE" || normalizedStatus === "ONLINE" || normalizedStatus === "CONNECTED" || normalizedStatus === "NORMAL" || normalizedStatus === "RUNNING";

                const statusClass = isOnline ? "online" : "offline";

                const statusBadgeClass = isOnline ? "active" : "inactive";

                const statusText = isOnline ? "Online" : "Offline";

                const statusIcon = isOnline ? "bi-check-circle-fill" : "bi-x-circle-fill";

                /* =================================================
                   SAFE VALUES
                ================================================= */

                const safeSiteName = escapeHtml(siteName);

                const safePanelID = escapeHtml(panelID);

                const safeDvrIP = escapeHtml(dvrIP);

                const safeDvrPort = escapeHtml(dvrPort);

                const safeLastPanelUpdated = escapeHtml(lastPanelUpdated);

                const safeLastAlertDateTime = escapeHtml(lastAlertDateTime);

                const safeAlertType = escapeHtml(alertType);

                const safePanelStatus = escapeHtml(panelStatus);

                /* =================================================
                   CARD HTML
                ================================================= */

                html += `<div class="site-card" data-category="${statusClass}" data-alert="${todayAlertCount > 0 ? "yes" : "no"}" data-site="${safeSiteName}">

                        <!-- ======================================
                             HEADER
                        ======================================= -->

                        <div class="site-card-header ${statusBadgeClass}">
                            <div class="site-card-title-row">

                                <!-- SITE NAME -->

                                <div class="site-title-area">
                                    <div class="site-icon">
                                        <i class="bi bi-building"></i>
                                    </div>
                                    <div style="min-width:0;">
                                        <div class="site-name" title="${safeSiteName}">
                                            ${safeSiteName}
                                        </div>
                                    </div>
                                </div>                                                           
                            </div>

                            <!-- ==================================
                                 LAST UPDATE
                            =================================== -->

                            <div class="communication-bar">
                                <i class="bi bi-clock-history"></i>
                                <span> Last Update: </span>
                                <span class="communication-time" title="${safeLastPanelUpdated}">
                                    ${safeLastPanelUpdated}
                                </span>
                            </div>
                        </div>

                        <!-- ======================================
                             BODY
                        ======================================= -->

                        <div class="site-card-body">

                          <!-- LAST ALERT -->

                            <div class="site-info-row">
                                <div class="site-info-left">
                                    <div class="site-info-icon">
                                        <i class="bi bi-bell"></i>
                                    </div>
                                    <div class="site-info-label">
                                        Last Alert
                                    </div>
                                </div>
                                <div class="site-info-value alert-value" title="${safeLastAlertDateTime}">
                                    ${safeLastAlertDateTime}
                                </div>
                            </div>

                            <!-- ALERT TYPE -->

                            <div class="site-info-row">
                                <div class="site-info-left">
                                    <div class="site-info-icon">
                                        <i class="bi bi-exclamation-triangle"></i>
                                    </div>
                                    <div class="site-info-label">
                                        Alert Name
                                    </div>
                                </div>
                                <div class="site-info-value" title="${safeAlertType}">
                                    ${safeAlertType}
                                </div>
                            </div>

                            <!-- TODAY ALERT COUNT -->

                            <div class="site-info-row">
                                <div class="site-info-left">
                                    <div class="site-info-icon">
                                        <i class="bi bi-bell-fill"></i>
                                    </div>
                                    <div class="site-info-label">
                                        Today's Alerts
                                    </div>
                                </div>
                                <div class="alert-count">
                                    ${formatNumber(todayAlertCount)}
                                </div>
                            </div>

                            <!-- PANEL STATUS -->

                            <div class="site-info-row">
                                <div class="site-info-left">
                                    <div class="site-info-icon">
                                        <i class="bi bi-cpu"></i>
                                    </div>
                                    <div class="site-info-label">
                                        Panel Status
                                    </div>
                                </div>
                                <div class="panel-status-badge ${statusBadgeClass}">
                                    <i class="bi ${statusIcon}"></i>
                                    ${statusText}
                                </div>
                            </div>
                        </div>
                    </div>  `;
            }
            catch (error) {
                console.error("Error rendering site:", index, error);
            }
        }
    );

    /* ========================================================
       INSERT CARDS
    ======================================================== */

    grid.html(html);

    /* ========================================================
       VERIFY
    ======================================================== */

    const renderedCount = grid.find(".site-card").length;
}

/* ============================================================
   FILTER SITES
============================================================ */

function filterSites() {

    const searchText = String($("#siteSearch").val() || "").trim().toLowerCase();

    let visibleCount = 0;

    const cards = $("#siteGrid .site-card");

    cards.each(
        function () {

            const card = $(this);

            const category = String(card.attr("data-category") || "").toLowerCase();

            const alert = String(card.attr("data-alert") || "no").toLowerCase();

            const siteName = String(card.attr("data-site") || "").toLowerCase();

            /* ------------------------------------------------
               CATEGORY
            ------------------------------------------------ */

            let categoryMatch = false;

            switch (currentCategory) {
                case "all": categoryMatch = true;
                    break;

                case "online": categoryMatch = category === "online";
                    break;

                case "offline": categoryMatch = category === "offline";
                    break;

                case "alert": categoryMatch = alert === "yes";
                    break;

                default: categoryMatch = true;
                    break;
            }

            /* ------------------------------------------------
               SEARCH
            ------------------------------------------------ */

            const searchMatch = searchText === "" || siteName.includes(searchText);

            /* ------------------------------------------------
               DISPLAY
            ------------------------------------------------ */

            if (categoryMatch && searchMatch) {
                card.show();
                visibleCount++;
            }
            else {
                card.hide();
            }
        }
    );

    /* ========================================================
       NO RESULT
    ======================================================== */

    if (visibleCount === 0) {
        $("#siteGrid").hide();

        $("#noSites").show();

        if (searchText !== "") {
            $("#noSites .no-sites-text").text("No sites found for \"" + searchText + "\"");
        }
        else {
            $("#noSites .no-sites-text").text("No sites found");
        }
    }
    else {
        $("#siteGrid").show();
        $("#noSites").hide();
    }
}

/* ============================================================
   SHOW NO SITES
============================================================ */

function showNoSites(message) {

    $("#siteGrid").empty().hide();

    $("#noSites").show();

    $("#noSites .no-sites-text").text(message || "No sites found");

}


/* ============================================================
   GET VALUE
============================================================ */

function getValue(object, possibleKeys, defaultValue) {

    if (!object || typeof object !== "object") {
        return defaultValue;
    }

    for (let i = 0; i < possibleKeys.length; i++) {

        const key = possibleKeys[i];

        if (Object.prototype.hasOwnProperty.call(object, key)) {

            const value = object[key];

            if (value !== null && value !== undefined && String(value).trim() !== "") {
                return value;
            }
        }
    }
    return defaultValue;
}

/* ============================================================
   FORMAT NUMBER
============================================================ */

function formatNumber(value) {

    const number = Number(value || 0);

    if (!Number.isFinite(number)) {
        return "0";
    }

    return number.toLocaleString("en-IN");
}


/* ============================================================
   ESCAPE HTML
============================================================ */

function escapeHtml(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}