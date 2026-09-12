"use strict";

/* =========================================================
   GLOBAL VARIABLES
   ========================================================= */

let ClientName = null;
let branchData = [];

let LIVECAM = null;

let liveTimerInterval = null;
let imageRefreshInterval = null;

let selectedCamera = null;
let selectedCameraGroup = null;

const LIVE_DURATION_MINUTES = 1;


/* =========================================================
   DOCUMENT READY
   ========================================================= */

$(document).ready(function () {

    console.log("LiveViewHDFCPhase.js loaded.");

    AddCameraPageStyles();

    InitializePage();

});


/* =========================================================
   INITIALIZE PAGE
   ========================================================= */

function InitializePage() {

    const clientDropdown = $("#clientDropdown");

    if (clientDropdown.length === 0) {

        console.error(
            "clientDropdown not found."
        );

        return;
    }

    const selectedClient =
        sessionStorage.getItem("selectedClient");

    if (selectedClient) {

        clientDropdown
            .val(selectedClient)
            .trigger("change.select2");

    }

    LoadDropdownData();

}


/* =========================================================
   STYLES
   ========================================================= */

function AddCameraPageStyles() {

    if ($("#liveCameraDynamicStyle").length > 0) {
        return;
    }

    $("head").append(`

        <style id="liveCameraDynamicStyle">

            .camera-container {
                width: 100%;
                margin-top: 20px;
                margin-bottom: 20px;
            }

            /* =========================
               CAMERA GROUP
               ========================= */

            .camera-group-container {
                display: flex;
                width: 100%;
                padding: 14px;
                background: linear-gradient(
                    180deg,
                    #111827,
                    #0f172a
                );
                border: 1px solid rgba(255,255,255,.08);
                border-radius: 16px;
                box-shadow: 0 8px 25px rgba(0,0,0,.25);
                overflow-x: auto;
            }

            .camera-group-row {
                display: flex;
                align-items: center;
                gap: 12px;
                width: 100%;
                white-space: nowrap;
            }

            .camera-group-btn {
                min-width: 130px;
                height: 44px;
                padding: 0 18px;

                display: inline-flex;
                align-items: center;
                justify-content: center;

                gap: 8px;

                background:
                    linear-gradient(
                        135deg,
                        #dc2626,
                        #b91c1c
                    );

                color: #fff;

                border: 1px solid #ef4444;
                border-radius: 9px;

                font-size: 13px;
                font-weight: 600;

                cursor: pointer;

                transition: all .2s ease;

                box-shadow:
                    0 4px 10px rgba(220,38,38,.25);

                flex-shrink: 0;
            }

            .camera-group-btn:hover {

                background:
                    linear-gradient(
                        135deg,
                        #ef4444,
                        #dc2626
                    );

                border-color: #f87171;

                transform: translateY(-2px);

                box-shadow:
                    0 6px 14px rgba(220,38,38,.40);
            }

            .camera-group-btn.active {

                background:
                    linear-gradient(
                        135deg,
                        #16a34a,
                        #15803d
                    ) !important;

                color: #fff !important;

                border-color: #4ade80 !important;

                box-shadow:
                    0 0 0 2px rgba(34,197,94,.25),
                    0 8px 20px rgba(34,197,94,.35) !important;

                transform: translateY(-2px);
            }


            /* =========================
               TIMER
               ========================= */

            #liveStatusContainer {

                width: 100%;

                display: block;

                margin-top: 20px;
                margin-bottom: 20px;

                position: relative;

                z-index: 100;
            }

            .live-status-card {

                width: 100%;

                min-height: 58px;

                display: flex;

                align-items: center;

                padding: 15px 20px;

                background:
                    linear-gradient(
                        180deg,
                        #111827,
                        #0f172a
                    );

                border:
                    1px solid rgba(255,255,255,.10);

                border-radius: 14px;

                box-shadow:
                    0 8px 25px rgba(0,0,0,.25);
            }

            .live-status-running {

                display: inline-flex;

                align-items: center;

                gap: 9px;

                color: #4ade80;

                font-size: 16px;

                font-weight: 600;

                text-shadow:
                    0 0 6px rgba(74,222,128,.45);
            }

            .live-status-running i {

                color: #4ade80;

                font-size: 20px;
            }

            #liveTimer {

                display: inline-block;

                min-width: 90px;

                color: #fff;

                font-size: 19px;

                font-weight: 700;

                letter-spacing: 1.5px;

                margin-left: 5px;
            }

            .live-status-stopped {

                display: inline-flex;

                align-items: center;

                gap: 8px;

                color: #f87171;

                font-size: 16px;

                font-weight: 600;
            }

            .live-status-stopped i {

                font-size: 20px;
            }


            /* =========================
               CAMERA GRID
               ========================= */

            .camera-grid {

                display: grid;

                grid-template-columns:
                    repeat(2, minmax(0, 1fr));

                gap: 18px;

                width: 100%;

                margin-top: 20px;
            }


            /* =========================
               CAMERA CARD
               ========================= */

            .camera-card {

                width: 100%;

                min-width: 0;

                background:
                    linear-gradient(
                        180deg,
                        #111827,
                        #0f172a
                    );

                border:
                    1px solid rgba(255,255,255,.08);

                border-radius: 14px;

                overflow: hidden;

                box-shadow:
                    0 8px 25px rgba(0,0,0,.25);

                transition:
                    all .2s ease;
            }

            .camera-card:hover {

                border-color:
                    rgba(59,130,246,.45);

                box-shadow:
                    0 10px 30px rgba(0,0,0,.35);
            }

            .camera-card.selected-camera {

                border-color: #22c55e;

                box-shadow:
                    0 0 0 2px rgba(34,197,94,.15),
                    0 10px 30px rgba(34,197,94,.15);
            }


            /* =========================
               CAMERA HEADER
               ========================= */

            .camera-header {

                height: 45px;

                padding: 0 12px;

                display: flex;

                align-items: center;

                justify-content: space-between;

                background:
                    rgba(2,6,23,.55);

                border-bottom:
                    1px solid rgba(255,255,255,.06);
            }

            .camera-live {

                display: inline-flex;

                align-items: center;

                gap: 6px;

                color: #4ade80;

                font-size: 12px;

                font-weight: 700;
            }

            .camera-live i {

                color: #ef4444;

                font-size: 9px;
            }

            .camera-actions {

                display: flex;

                gap: 6px;
            }

            .camera-action-btn {

                width: 30px;

                height: 30px;

                display: flex;

                align-items: center;

                justify-content: center;

                background:
                    rgba(255,255,255,.06);

                color: #fff;

                border:
                    1px solid rgba(255,255,255,.10);

                border-radius: 7px;

                cursor: pointer;

                transition:
                    all .2s ease;
            }

            .camera-action-btn:hover {

                background: #2563eb;

                border-color: #3b82f6;
            }


            /* =========================
               CAMERA IMAGE
               ========================= */

            .camera-image {

                width: 100%;

                background: #020617;

                padding: 10px;
            }

            .camera-preview {

                width: 100%;

                height: 360px;

                object-fit: fill;

                display: block;

                background: #000;

                border-radius: 8px;
            }


            /* =========================
               FOOTER
               ========================= */

            .camera-footer {

                height: 42px;

                display: flex;

                align-items: center;

                padding: 0 14px;

                color: #fff;

                font-size: 13px;

                font-weight: 600;

                background:
                    rgba(2,6,23,.55);

                border-top:
                    1px solid rgba(255,255,255,.06);
            }


            /* =========================
               EMPTY
               ========================= */

            .no-camera-message {

                width: 100%;

                padding: 40px 20px;

                text-align: center;

                color: #94a3b8;

                background:
                    linear-gradient(
                        180deg,
                        #111827,
                        #0f172a
                    );

                border:
                    1px solid rgba(255,255,255,.08);

                border-radius: 14px;
            }


            /* =========================
               EXPAND
               ========================= */

            .camera-card.camera-expanded {

                grid-column: 1 / -1;

                width: 100%;
            }

            .camera-card.camera-expanded
            .camera-preview {

                height: 650px;
            }


            /* =========================
               RESPONSIVE
               ========================= */

            @media(max-width:768px) {

                .camera-grid {

                    grid-template-columns: 1fr;
                }

                .camera-preview {

                    height: 350px;
                }

                .camera-card.camera-expanded
                .camera-preview {

                    height: 400px;
                }
            }

            @media(max-width:480px) {

                .camera-preview {

                    height: 250px;
                }

                .camera-card.camera-expanded
                .camera-preview {

                    height: 300px;
                }

                .camera-group-btn {

                    min-width: 105px;

                    height: 40px;

                    font-size: 12px;
                }

                .live-status-running {

                    font-size: 14px;
                }

                #liveTimer {

                    font-size: 16px;
                }
            }

        </style>

    `);
}


/* =========================================================
   EVENTS
   ========================================================= */

$(document).on(
    "change",
    "#clientDropdown",
    function () {

        const value = $(this).val();

        sessionStorage.setItem(
            "selectedClient",
            value || ""
        );

        ClearCameraArea();

        LoadDropdownData();
    }
);


$(document).on(
    "change",
    "#branchCodeDropDown",
    function () {

        const srno = $(this).val();

        if (!srno) {
            return;
        }

        SyncDropdowns(srno);

        LoadDVRData(srno);
    }
);


$(document).on(
    "change",
    "#siteDropDown",
    function () {

        const srno = $(this).val();

        if (!srno) {
            return;
        }

        SyncDropdowns(srno);

        LoadDVRData(srno);
    }
);


$(document).on(
    "change",
    "#panelIDDropDown",
    function () {

        const srno = $(this).val();

        if (!srno) {
            return;
        }

        SyncDropdowns(srno);

        LoadDVRData(srno);
    }
);


$(document).on(
    "change",
    "#DVRIDDropDown",
    function () {

        const dvrValue = $(this).val();

        if (!dvrValue) {
            return;
        }

        LoadSiteInfo();
    }
);


$(document).on(
    "click",
    "#showBtn",
    function () {

        StartLiveView();
    }
);


$(document).on(
    "click",
    "#clearBtn",
    function () {

        ClearLiveView();
    }
);


$(document).on(
    "click",
    ".camera-group-btn",
    function () {

        const group =
            $(this).attr("data-group");

        SelectCameraGroup(group);
    }
);


$(document).on(
    "click",
    ".camera-card",
    function (e) {

        if (
            $(e.target)
                .closest(".camera-action-btn")
                .length
        ) {

            return;
        }

        const camNo =
            $(this).attr("data-camera");

        SelectCamera(camNo);
    }
);


/* =========================================================
   START LIVE VIEW
   ========================================================= */

function StartLiveView() {

    console.log("Starting live view.");

    const dvrValue =
        $("#DVRIDDropDown").val();

    if (!dvrValue) {

        alert("Please select DVR.");

        return;
    }


    /*
        Stop any previous session.
    */

    StopLiveIntervals();


    /*
        Show loader.
    */

    $("#pageLoader").css(
        "display",
        "flex"
    );


    /*
        IMPORTANT:
        Start timer immediately.

        Timer does NOT wait for:
        GetSiteInfo()
        CreateNebFile()
        camera loading
    */

    StartLiveTimer(
        LIVE_DURATION_MINUTES
    );


    /*
        Create NEB file.
    */

    CreateNebFile();


    /*
        Load site information.
    */

    LoadSiteInfo();


    /*
        Hide loader after a short time.
    */

    setTimeout(
        function () {

            $("#pageLoader").hide();

        },
        1200
    );
}


/* =========================================================
   STOP LIVE INTERVALS
   ========================================================= */

function StopLiveIntervals() {

    if (liveTimerInterval !== null) {

        clearInterval(
            liveTimerInterval
        );

        liveTimerInterval = null;
    }


    if (imageRefreshInterval !== null) {

        clearInterval(
            imageRefreshInterval
        );

        imageRefreshInterval = null;
    }
}


/* =========================================================
   DROPDOWN SYNC
   ========================================================= */

function SyncDropdowns(srno) {

    $("#branchCodeDropDown")
        .val(srno)
        .trigger("change.select2");

    $("#siteDropDown")
        .val(srno)
        .trigger("change.select2");

    $("#panelIDDropDown")
        .val(srno)
        .trigger("change.select2");
}


/* =========================================================
   LOAD DROPDOWN DATA
   ========================================================= */

function LoadDropdownData() {

    const clientSite =
        $("#clientDropdown").val();

    if (!clientSite) {

        console.log(
            "Client not selected."
        );

        return;
    }


    $.ajax({

        url:
            "/LiveView/GetBranchList",

        type:
            "GET",

        data: {

            clientSite:
                clientSite
        },

        dataType:
            "json",

        success:
            function (response) {

                console.log(
                    "GetBranchList:",
                    response
                );


                if (
                    response &&
                    response.data &&
                    Array.isArray(response.data)
                ) {

                    response =
                        response.data;
                }


                if (!Array.isArray(response)) {

                    console.error(
                        "Invalid branch response."
                    );

                    return;
                }


                branchData =
                    response;


                const branchDDL =
                    $("#branchCodeDropDown");

                const siteDDL =
                    $("#siteDropDown");

                const panelDDL =
                    $("#panelIDDropDown");

                const dvrDDL =
                    $("#DVRIDDropDown");


                branchDDL.empty();

                siteDDL.empty();

                panelDDL.empty();

                dvrDDL.empty();


                branchDDL.append(
                    new Option(
                        "Select",
                        ""
                    )
                );

                siteDDL.append(
                    new Option(
                        "Select",
                        ""
                    )
                );

                panelDDL.append(
                    new Option(
                        "Select",
                        ""
                    )
                );

                dvrDDL.append(
                    new Option(
                        "Select",
                        ""
                    )
                );


                $.each(
                    response,
                    function (i, item) {

                        if (!item) {
                            return;
                        }


                        const srno =
                            item.srno ??
                            item.SrNo ??
                            item.SRNo ??
                            "";


                        const branchCode =
                            item.branchcode ??
                            item.BranchCode ??
                            "";


                        const siteName =
                            item.sitename ??
                            item.SiteName ??
                            "";


                        const panelId =
                            item.panelid ??
                            item.PanelID ??
                            "";


                        if (!srno) {
                            return;
                        }


                        branchDDL.append(
                            new Option(
                                branchCode,
                                srno
                            )
                        );


                        siteDDL.append(
                            new Option(
                                siteName,
                                srno
                            )
                        );


                        panelDDL.append(
                            new Option(
                                panelId,
                                srno
                            )
                        );
                    }
                );


                branchDDL
                    .val("")
                    .trigger("change.select2");

                siteDDL
                    .val("")
                    .trigger("change.select2");

                panelDDL
                    .val("")
                    .trigger("change.select2");

                dvrDDL
                    .val("")
                    .trigger("change.select2");
            },

        error:
            function (xhr, status, error) {

                console.error(
                    "GetBranchList Error:",
                    xhr.status,
                    status,
                    error
                );

                alert(
                    "Unable to list Data."
                );
            }
    });
}


/* =========================================================
   LOAD DVR DATA
   ========================================================= */

function LoadDVRData(SrNo) {

    if (!SrNo) {
        return;
    }


    const ddl =
        $("#DVRIDDropDown");


    ddl.empty();


    ddl.append(
        new Option(
            "Loading DVR...",
            ""
        )
    );


    $.ajax({

        url:
            "/LiveView/GetDVRList",

        type:
            "GET",

        data: {

            SrNo:
                SrNo
        },

        dataType:
            "json",

        success:
            function (response) {

                console.log(
                    "GetDVRList:",
                    response
                );


                ddl.empty();


                if (
                    response &&
                    response.data &&
                    Array.isArray(response.data)
                ) {

                    response =
                        response.data;
                }


                if (
                    !response ||
                    !Array.isArray(response) ||
                    response.length === 0
                ) {

                    ddl.append(
                        new Option(
                            "No DVR Available",
                            ""
                        )
                    );

                    return;
                }


                $.each(
                    response,
                    function (i, item) {

                        if (!item) {
                            return;
                        }


                        const value =
                            item.dvripportcam ??
                            item.DVRIPPORTCAM ??
                            item.dvrIpPortCam ??
                            "";


                        const text =
                            item.dvrname ??
                            item.DVRName ??
                            item.dvrName ??
                            value;


                        if (!value) {
                            return;
                        }


                        ddl.append(
                            $("<option>", {

                                value:
                                    value,

                                text:
                                    text
                            })
                        );
                    }
                );


                const firstDvr =
                    ddl.find("option")
                        .not('[value=""]')
                        .first()
                        .val();


                if (firstDvr) {

                    ddl.val(
                        firstDvr
                    );

                    ddl.trigger(
                        "change"
                    );
                }
            },

        error:
            function (xhr, status, error) {

                console.error(
                    "GetDVRList Error:",
                    xhr.status,
                    status,
                    error
                );


                ddl.empty();


                ddl.append(
                    new Option(
                        "Unable to load DVR",
                        ""
                    )
                );


                alert(
                    "Unable to load DVR list."
                );
            }
    });
}


/* =========================================================
   LOAD SITE INFORMATION
   ========================================================= */

function LoadSiteInfo() {

    const dvrValue =
        $("#DVRIDDropDown").val();

    if (!dvrValue) {
        return;
    }


    const split =
        dvrValue.split("_");


    const DVRIP =
        split[0];

    const DVRPORT =
        split[1];


    if (!DVRIP || !DVRPORT) {

        console.error(
            "Invalid DVR value:",
            dvrValue
        );

        return;
    }


    $.ajax({

        url:
            "/LiveView/GetSiteInfo",

        type:
            "GET",

        data: {

            DVRIP:
                DVRIP,

            DVRPORT:
                DVRPORT
        },

        dataType:
            "json",

        success:
            function (response) {

                console.log(
                    "GetSiteInfo:",
                    response
                );


                if (
                    !response ||
                    !Array.isArray(response) ||
                    response.length === 0
                ) {

                    console.log(
                        "Site information not found."
                    );

                    RenderCameraGrid("");

                    StartImageRefresh();

                    return;
                }


                const SiteData =
                    response[0];


                $("#lblSiteName")
                    .text(
                        SiteData.sitename ??
                        SiteData.SiteName ??
                        "-"
                    );


                $("#lblBranchCode")
                    .text(
                        SiteData.branchcode ??
                        SiteData.BranchCode ??
                        "-"
                    );


                $("#lblAddress")
                    .text(
                        SiteData.address ??
                        SiteData.Address ??
                        "-"
                    );


                $("#lblCameraCount")
                    .text(
                        SiteData.nocam ??
                        SiteData.NoCam ??
                        SiteData.noofcamera ??
                        "-"
                    );


                LIVECAM =
                    SiteData.livecam ??
                    SiteData.LiveCam ??
                    SiteData.live_cameras ??
                    "";


                const status =
                    SiteData.status
                        ? SiteData.status
                            .toString()
                            .trim()
                            .toUpperCase()
                        : "";


                $("#statusID")
                    .removeClass(
                        "status-active status-inactive"
                    )
                    .text(
                        status || "-"
                    );


                if (
                    status === "ACTIVE"
                ) {

                    $("#statusID")
                        .addClass(
                            "status-active"
                        );

                }
                else {

                    $("#statusID")
                        .addClass(
                            "status-inactive"
                        );
                }


                /*
                    Render cameras.
                */

                RenderCameraGrid(
                    LIVECAM
                );


                /*
                    Start image refresh.
                */

                StartImageRefresh();
            },

        error:
            function (xhr, status, error) {

                console.error(
                    "GetSiteInfo Error:",
                    xhr.status,
                    status,
                    error
                );

                alert(
                    "Unable to load site information."
                );
            }
    });
}


/* =========================================================
   CREATE NEB FILE
   ========================================================= */

function CreateNebFile() {

    const dvrValue =
        $("#DVRIDDropDown").val();

    if (!dvrValue) {
        return;
    }


    const split =
        dvrValue.split("_");


    const DVRIP =
        split[0];

    const DVRPORT =
        split[1];


    if (!DVRIP || !DVRPORT) {
        return;
    }


    $.ajax({

        url:
            "/LiveViewHDFCPhase/CreateNebFileHDFCPhase",

        type:
            "GET",

        data: {

            DVR_IPPORT:
                DVRIP + "_" + DVRPORT
        },

        success:
            function (response) {

                console.log(
                    "NEB Response:",
                    response
                );
            },

        error:
            function (xhr, status, error) {

                console.error(
                    "CreateNebFile Error:",
                    xhr.status,
                    status,
                    error
                );
            }
    });
}


/* =========================================================
   LIVE TIMER
   ========================================================= */

function StartLiveTimer(minutes) {

    /*
        Always stop previous timer.
    */

    if (liveTimerInterval !== null) {

        clearInterval(
            liveTimerInterval
        );

        liveTimerInterval = null;
    }


    let remainingSeconds =
        parseInt(
            minutes,
            10
        ) * 60;


    if (
        isNaN(remainingSeconds) ||
        remainingSeconds <= 0
    ) {

        remainingSeconds = 60;
    }


    /*
        IMPORTANT:
        Create timer UI immediately.
    */

    const timerContainer =
        $("#liveStatusContainer");


    if (!timerContainer.length) {

        console.error(
            "#liveStatusContainer not found in HTML."
        );

        return;
    }


    timerContainer.html(`

        <div class="live-status-card">

            <span class="live-status-running">

                <i class="ti ti-player-play-filled"></i>

                <span>
                    Live View will stop after
                </span>

                <span id="liveTimer">
                    00:01:00
                </span>

            </span>

        </div>

    `);


    /*
        Timer update function.
    */

    function UpdateTimer() {

        const timerElement =
            document.getElementById(
                "liveTimer"
            );


        if (!timerElement) {

            console.error(
                "#liveTimer element not found."
            );

            return;
        }


        const hours =
            Math.floor(
                remainingSeconds / 3600
            );


        const mins =
            Math.floor(
                (remainingSeconds % 3600) / 60
            );


        const seconds =
            remainingSeconds % 60;


        timerElement.textContent =

            String(hours)
                .padStart(2, "0")

            + ":"

            + String(mins)
                .padStart(2, "0")

            + ":"

            + String(seconds)
                .padStart(2, "0");
    }


    /*
        Display immediately.
    */

    UpdateTimer();


    /*
        Start countdown.
    */

    liveTimerInterval =
        setInterval(
            function () {

                remainingSeconds--;


                /*
                    Timer completed.
                */

                if (
                    remainingSeconds <= 0
                ) {

                    remainingSeconds = 0;

                    UpdateTimer();


                    /*
                        Stop timer.
                    */

                    clearInterval(
                        liveTimerInterval
                    );

                    liveTimerInterval = null;


                    /*
                        Stop image refresh.
                    */

                    if (
                        imageRefreshInterval !== null
                    ) {

                        clearInterval(
                            imageRefreshInterval
                        );

                        imageRefreshInterval = null;
                    }


                    /*
                        Show stopped message.
                    */

                    timerContainer.html(`

                        <div class="live-status-card">

                            <span class="live-status-stopped">

                                <i class="ti ti-player-stop-filled"></i>

                                Live View stopped

                            </span>

                        </div>

                    `);


                    return;
                }


                UpdateTimer();

            },
            1000
        );
}


/* =========================================================
   OLD FUNCTION COMPATIBILITY
   ========================================================= */

function TimeDuration(liveDuration) {

    StartLiveTimer(
        liveDuration
    );
}


/* =========================================================
   RENDER CAMERA GRID
   ========================================================= */

function RenderCameraGrid(liveCameraList) {

    /*
        IMPORTANT:
        Only clear cameraContainer.
        Timer is outside it.
    */

    const container =
        $("#cameraContainer").first();


    if (!container.length) {

        console.error(
            "#cameraContainer not found."
        );

        return;
    }


    container.empty();


    selectedCamera = null;

    selectedCameraGroup = null;


    if (
        !liveCameraList ||
        String(liveCameraList).trim() === ""
    ) {

        container.html(`

            <div class="no-camera-message">

                <i class="ti ti-camera-off"></i>

                No camera available.

            </div>

        `);

        return;
    }


    let cameras;


    if (
        Array.isArray(
            liveCameraList
        )
    ) {

        cameras =
            liveCameraList.map(
                function (x) {

                    return String(x)
                        .trim();
                }
            );

    }
    else {

        cameras =
            String(liveCameraList)
                .split(",")
                .map(
                    function (x) {

                        return x.trim();
                    }
                )
                .filter(
                    function (x) {

                        return x !== "";
                    }
                );
    }


    /*
        Remove duplicates.
    */

    cameras =
        [...new Set(cameras)];


    /*
        Camera groups.
    */

    const groups = {

        "1-4": [],

        "5-8": [],

        "9-12": [],

        "13-16": []
    };


    $.each(
        cameras,
        function (index, camNo) {

            const number =
                parseInt(
                    camNo,
                    10
                );


            if (
                number >= 1 &&
                number <= 4
            ) {

                groups["1-4"]
                    .push(camNo);

            }
            else if (
                number >= 5 &&
                number <= 8
            ) {

                groups["5-8"]
                    .push(camNo);

            }
            else if (
                number >= 9 &&
                number <= 12
            ) {

                groups["9-12"]
                    .push(camNo);

            }
            else if (
                number >= 13 &&
                number <= 16
            ) {

                groups["13-16"]
                    .push(camNo);
            }
        }
    );


    /*
        Group buttons.
    */

    let groupHtml = `

        <div class="camera-group-container">

            <div class="camera-group-row">

    `;


    Object.keys(groups).forEach(
        function (group) {

            if (
                groups[group].length > 0
            ) {

                groupHtml += `

                    <button
                        type="button"
                        class="camera-group-btn"
                        data-group="${group}">

                        <i class="ti ti-camera"></i>

                        Cam ${group}

                    </button>

                `;
            }
        }
    );


    groupHtml += `

            </div>

        </div>

    `;


    /*
        Only create cameraGrid.
        Do NOT create cameraContainer.
    */

    const gridHtml = `

        <div
            id="cameraGrid"
            class="camera-grid">
        </div>

    `;


    container.html(
        groupHtml +
        gridHtml
    );


    /*
        Select first available group.
    */

    let firstGroup = null;


    Object.keys(groups).some(
        function (group) {

            if (
                groups[group].length > 0
            ) {

                firstGroup =
                    group;

                return true;
            }

            return false;
        }
    );


    if (firstGroup) {

        SelectCameraGroup(
            firstGroup
        );
    }
}


/* =========================================================
   SELECT CAMERA GROUP
   ========================================================= */

function SelectCameraGroup(group) {

    if (!group) {
        return;
    }


    selectedCameraGroup =
        group;


    /*
        Active button.
    */

    $(".camera-group-btn")
        .removeClass(
            "active"
        );


    $(
        '.camera-group-btn[data-group="' +
        group +
        '"]'
    )
        .addClass(
            "active"
        );


    /*
        Get cameras.
    */

    const cameras =
        GetGroupCameras(
            group
        );


    /*
        Render all cameras.
    */

    RenderSelectedCameras(
        cameras
    );
}


/* =========================================================
   GET GROUP CAMERAS
   ========================================================= */

function GetGroupCameras(group) {

    if (!LIVECAM) {
        return [];
    }


    let cameras;


    if (
        Array.isArray(
            LIVECAM
        )
    ) {

        cameras =
            LIVECAM.map(
                function (x) {

                    return String(x)
                        .trim();
                }
            );

    }
    else {

        cameras =
            String(LIVECAM)
                .split(",")
                .map(
                    function (x) {

                        return x.trim();
                    }
                )
                .filter(
                    function (x) {

                        return x !== "";
                    }
                );
    }


    cameras =
        [...new Set(cameras)];


    return cameras.filter(
        function (camNo) {

            const number =
                parseInt(
                    camNo,
                    10
                );


            if (group === "1-4") {

                return (
                    number >= 1 &&
                    number <= 4
                );
            }


            if (group === "5-8") {

                return (
                    number >= 5 &&
                    number <= 8
                );
            }


            if (group === "9-12") {

                return (
                    number >= 9 &&
                    number <= 12
                );
            }


            if (group === "13-16") {

                return (
                    number >= 13 &&
                    number <= 16
                );
            }


            return false;
        }
    );
}


/* =========================================================
   RENDER SELECTED CAMERAS
   ========================================================= */

function RenderSelectedCameras(cameras) {

    const grid =
        $("#cameraGrid");


    if (!grid.length) {

        console.error(
            "#cameraGrid not found."
        );

        return;
    }


    grid.empty();


    selectedCamera = null;


    if (
        !cameras ||
        cameras.length === 0
    ) {

        grid.html(`

            <div class="no-camera-message">

                No camera available in this group.

            </div>

        `);

        return;
    }


    /*
        Create one card for every camera.
    */

    $.each(
        cameras,
        function (index, camNo) {

            const safeCamNo =
                String(camNo);


            const card = `

                <div
                    class="camera-card"
                    data-camera="${safeCamNo}">

                    <div class="camera-header">

                        <div class="camera-live">

                            <i class="ti ti-circle-filled"></i>

                            LIVE

                        </div>


                        <div class="camera-actions">

                            <button
                                type="button"
                                class="camera-action-btn"
                                title="Snapshot"
                                onclick="DownloadSnapshot('${safeCamNo}')">

                                <i class="ti ti-camera"></i>

                            </button>


                            <button
                                type="button"
                                class="camera-action-btn expand-camera-btn"
                                title="Expand"
                                onclick="ToggleCamera(this)">

                                <i class="ti ti-maximize"></i>

                            </button>

                        </div>

                    </div>


                    <div class="camera-image">

                        <img
                            id="cameraImage${safeCamNo}"
                            class="camera-preview"
                            src=""
                            alt="Camera ${safeCamNo}" />

                    </div>


                    <div class="camera-footer">

                        Camera ${safeCamNo}

                    </div>

                </div>

            `;


            grid.append(
                card
            );
        }
    );


    /*
        Highlight first camera.
    */

    if (cameras.length > 0) {

        SelectCamera(
            cameras[0]
        );
    }
}


/* =========================================================
   SELECT CAMERA
   ========================================================= */

function SelectCamera(camNo) {

    if (
        camNo === undefined ||
        camNo === null
    ) {

        return;
    }


    selectedCamera =
        String(camNo);


    /*
        Highlight selected camera.
    */

    $(".camera-card")
        .removeClass(
            "selected-camera"
        );


    $(
        '.camera-card[data-camera="' +
        camNo +
        '"]'
    )
        .addClass(
            "selected-camera"
        );


    /*
        Immediately load image.
    */

    RefreshSingleCamera(
        camNo
    );
}


/* =========================================================
   REFRESH SINGLE CAMERA
   ========================================================= */

function RefreshSingleCamera(camNo) {

    const dvrValue =
        $("#DVRIDDropDown").val();


    if (!dvrValue) {
        return;
    }


    const split =
        dvrValue.split("_");


    const DVRIP =
        split[0];

    const DVRPORT =
        split[1];


    if (!DVRIP || !DVRPORT) {
        return;
    }


    const image =
        $("#cameraImage" + camNo);


    if (!image.length) {
        return;
    }


    const imageUrl =

        "/LiveViewHDFCPhase/GetImage?" +

        "DVRIP=" +
        encodeURIComponent(
            DVRIP
        ) +

        "&DVRPORT=" +
        encodeURIComponent(
            DVRPORT
        ) +

        "&CAMNO=" +
        encodeURIComponent(
            camNo
        ) +

        "&t=" +
        Date.now();


    image.attr(
        "src",
        imageUrl
    );
}


/* =========================================================
   START IMAGE REFRESH
   ========================================================= */

function StartImageRefresh() {

    /*
        Stop old image refresh.
    */

    if (
        imageRefreshInterval !== null
    ) {

        clearInterval(
            imageRefreshInterval
        );

        imageRefreshInterval = null;
    }


    const dvrValue =
        $("#DVRIDDropDown").val();


    if (!dvrValue) {
        return;
    }


    if (!LIVECAM) {
        return;
    }


    function RefreshImages() {

        const cards =
            $("#cameraGrid .camera-card");


        if (!cards.length) {
            return;
        }


        cards.each(
            function () {

                const camNo =
                    $(this).attr(
                        "data-camera"
                    );


                if (
                    camNo !== undefined
                ) {

                    RefreshSingleCamera(
                        camNo
                    );
                }
            }
        );
    }


    /*
        Load immediately.
    */

    RefreshImages();


    /*
        Refresh every second.
    */

    imageRefreshInterval =
        setInterval(
            RefreshImages,
            1000
        );
}


/* =========================================================
   TOGGLE CAMERA
   ========================================================= */

function ToggleCamera(button) {

    if (!button) {
        return;
    }


    const card =
        button.closest(
            ".camera-card"
        );


    const grid =
        document.getElementById(
            "cameraGrid"
        );


    if (!card || !grid) {
        return;
    }


    const cards =
        grid.querySelectorAll(
            ".camera-card"
        );


    const icon =
        button.querySelector(
            "i"
        );


    /*
        RESTORE
    */

    if (
        card.classList.contains(
            "camera-expanded"
        )
    ) {

        cards.forEach(
            function (c) {

                c.style.display =
                    "block";
            }
        );


        card.classList.remove(
            "camera-expanded"
        );


        if (icon) {

            icon.className =
                "ti ti-maximize";
        }


        button.title =
            "Expand";


        return;
    }


    /*
        EXPAND
    */

    cards.forEach(
        function (c) {

            if (c !== card) {

                c.style.display =
                    "none";
            }
        }
    );


    card.classList.add(
        "camera-expanded"
    );


    if (icon) {

        icon.className =
            "ti ti-minimize";
    }


    button.title =
        "Restore";
}


/* =========================================================
   SNAPSHOT
   ========================================================= */

function DownloadSnapshot(camNo) {

    const image =
        document.getElementById(
            "cameraImage" + camNo
        );


    if (!image) {
        return;
    }


    if (
        !image.src ||
        image.src === window.location.href
    ) {

        alert(
            "Camera image is not available."
        );

        return;
    }


    const dvrValue =
        $("#DVRIDDropDown").val();


    if (!dvrValue) {
        return;
    }


    const split =
        dvrValue.split("_");


    const DVRIP =
        split[0];

    const DVRPORT =
        split[1];


    const link =
        document.createElement(
            "a"
        );


    link.href =
        image.src;


    link.download =

        DVRIP +
        "_" +
        DVRPORT +
        "_Camera" +
        camNo +
        ".jpg";


    document.body.appendChild(
        link
    );


    link.click();


    document.body.removeChild(
        link
    );
}


/* =========================================================
   CLEAR CAMERA AREA
   ========================================================= */

function ClearCameraArea() {

    StopLiveIntervals();


    LIVECAM = null;

    selectedCamera = null;

    selectedCameraGroup = null;


    /*
        Clear only camera area.
    */

    $("#cameraContainer")
        .first()
        .empty();


    /*
        Clear timer.
    */

    $("#liveStatusContainer")
        .empty();


    /*
        Clear site information.
    */

    $("#lblSiteName")
        .text("-");


    $("#lblBranchCode")
        .text("-");


    $("#lblAddress")
        .text("-");


    $("#lblCameraCount")
        .text("-");


    $("#statusID")
        .removeClass(
            "status-active status-inactive"
        )
        .text("-");
}


/* =========================================================
   CLEAR LIVE VIEW
   ========================================================= */

function ClearLiveView() {

    console.log(
        "Clearing live view."
    );


    StopLiveIntervals();


    LIVECAM = null;

    selectedCamera = null;

    selectedCameraGroup = null;


    /*
        Clear site information.
    */

    $("#lblSiteName")
        .text("-");


    $("#lblBranchCode")
        .text("-");


    $("#lblAddress")
        .text("-");


    $("#lblCameraCount")
        .text("-");


    $("#statusID")
        .removeClass(
            "status-active status-inactive"
        )
        .text("-");


    /*
        Show stopped message.
    */

    $("#liveStatusContainer")
        .html(`

            <div class="live-status-card">

                <span class="live-status-stopped">

                    <i class="ti ti-player-pause"></i>

                    Live View Stopped By User

                </span>

            </div>

        `);


    /*
        Clear camera area.
    */

    $("#cameraContainer")
        .first()
        .empty();
}
