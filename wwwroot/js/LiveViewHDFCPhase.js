let ClientName;
let branchData = [];
let LIVECAM = null;

let liveTimerInterval = null;
let imageRefreshInterval = null;

let selectedCameraGroup = null;

const GROUP_SIZE = 4;


/* =========================================================
   DOCUMENT READY
   ========================================================= */

$(document).ready(function () {

    LoadDropdownData();

});


/* =========================================================
   CLIENT CHANGE
   ========================================================= */

$(document).on("change", "#clientDropdown", function () {

    sessionStorage.setItem(
        "selectedClient",
        $(this).val()
    );

    ClearCameraArea();

    LoadDropdownData();

});


/* =========================================================
   BRANCH CHANGE
   ========================================================= */

$(document).on("change", "#branchCodeDropDown", function () {

    var srno = $(this).val();

    if (!srno)
        return;

    SyncDropdowns(srno);

    LoadDVRData(srno);

});


/* =========================================================
   SITE CHANGE
   ========================================================= */

$(document).on("change", "#siteDropDown", function () {

    var srno = $(this).val();

    if (!srno)
        return;

    SyncDropdowns(srno);

    LoadDVRData(srno);

});


/* =========================================================
   PANEL CHANGE
   ========================================================= */

$(document).on("change", "#panelIDDropDown", function () {

    var srno = $(this).val();

    if (!srno)
        return;

    SyncDropdowns(srno);

    LoadDVRData(srno);

});


/* =========================================================
   DVR CHANGE
   ========================================================= */

$(document).on("change", "#DVRIDDropDown", function () {

    var dvrValue = $(this).val();

    if (!dvrValue)
        return;

    LoadSiteInfo();

});


/* =========================================================
   SHOW BUTTON
   ========================================================= */

$(document).on("click", "#showBtn", function () {

    var dvrValue =
        $("#DVRIDDropDown").val();

    if (!dvrValue) {

        alert("Please select DVR.");

        return;
    }

    $("#pageLoader").css("display", "flex");

    /*
        Create NEB file
    */

    CreateNebFile();

    /*
        Load site information
        This also loads LIVECAM
    */

    LoadSiteInfo();

    /*
        Start 1 minute timer
    */

    TimeDuration(1);

    /*
        Give API some time
        and render camera groups
    */

    setTimeout(function () {

        if (LIVECAM) {

            RenderCameraGroups(LIVECAM);

        }

        $("#pageLoader").hide();

    }, 1000);

});


/* =========================================================
   CLEAR BUTTON
   ========================================================= */

$(document).on("click", "#clearBtn", function () {

    ClearLiveView();

});


/* =========================================================
   SYNC DROPDOWNS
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

    var clientSite =
        $("#clientDropdown").val();

    if (!clientSite)
        return;


    $.ajax({

        url: "/LiveView/GetBranchList",

        type: "GET",

        data: {
            clientSite: clientSite
        },

        dataType: "json",

        success: function (response) {

            console.log(
                "Branch Response:",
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

                console.log(
                    "Invalid branch response"
                );

                return;
            }


            branchData = response;


            var branchDDL =
                $("#branchCodeDropDown");

            var siteDDL =
                $("#siteDropDown");

            var panelDDL =
                $("#panelIDDropDown");

            var dvrDDL =
                $("#DVRIDDropDown");


            branchDDL.empty();
            siteDDL.empty();
            panelDDL.empty();
            dvrDDL.empty();


            branchDDL.append(
                new Option("Select", "")
            );

            siteDDL.append(
                new Option("Select", "")
            );

            panelDDL.append(
                new Option("Select", "")
            );

            dvrDDL.append(
                new Option("Select", "")
            );


            $.each(response, function (i, item) {

                if (!item)
                    return;


                var srno =
                    item.srno ??
                    item.SrNo ??
                    item.SRNo;


                var branchCode =
                    item.branchcode ??
                    item.BranchCode ??
                    "";


                var siteName =
                    item.sitename ??
                    item.SiteName ??
                    "";


                var panelId =
                    item.panelid ??
                    item.PanelID ??
                    "";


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

            });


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

        error: function (xhr, status, error) {

            console.log(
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

    if (!SrNo)
        return;


    var ddl =
        $("#DVRIDDropDown");


    ddl.empty();

    ddl.append(
        new Option(
            "Loading DVR...",
            ""
        )
    );


    $.ajax({

        url: "/LiveView/GetDVRList",

        type: "GET",

        data: {
            SrNo: SrNo
        },

        dataType: "json",

        success: function (response) {

            console.log(
                "DVR Response:",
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


            $.each(response, function (i, item) {

                if (!item)
                    return;


                var value =
                    item.dvripportcam ??
                    item.DVRIPPORTCAM ??
                    item.dvrIpPortCam ??
                    "";


                var text =
                    item.dvrname ??
                    item.DVRName ??
                    item.dvrName ??
                    value;


                if (!value)
                    return;


                ddl.append(
                    $("<option>", {
                        value: value,
                        text: text
                    })
                );

            });


            /*
                Automatically select first DVR
            */

            var firstDvr =
                ddl.find("option")
                    .not('[value=""]')
                    .first()
                    .val();


            if (firstDvr) {

                ddl.val(firstDvr);

                ddl.trigger("change");

            }

        },

        error: function (xhr, status, error) {

            console.log(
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
   LOAD SITE INFO
   ========================================================= */

function LoadSiteInfo() {

    var dvrValue =
        $("#DVRIDDropDown").val();


    if (!dvrValue)
        return;


    var split =
        dvrValue.split("_");


    var DVRIP =
        split[0];

    var DVRPORT =
        split[1];


    if (!DVRIP || !DVRPORT)
        return;


    $.ajax({

        url: "/LiveView/GetSiteInfo",

        type: "GET",

        data: {

            DVRIP: DVRIP,

            DVRPORT: DVRPORT

        },

        dataType: "json",

        success: function (response) {

            console.log(
                "Site Info:",
                response
            );


            if (
                !response ||
                response.length === 0
            ) {

                console.log(
                    "Site information not found."
                );

                return;
            }


            var SiteData =
                response[0];


            /*
                SITE NAME
            */

            $("#lblSiteName")
                .text(
                    SiteData.sitename ||
                    SiteData.SiteName ||
                    "-"
                );


            /*
                BRANCH
            */

            $("#lblBranchCode")
                .text(
                    SiteData.branchcode ||
                    SiteData.BranchCode ||
                    "-"
                );


            /*
                ADDRESS
            */

            $("#lblAddress")
                .text(
                    SiteData.address ||
                    SiteData.Address ||
                    "-"
                );


            /*
                CAMERA COUNT
            */

            $("#lblCameraCount")
                .text(
                    SiteData.nocam ||
                    SiteData.NoCam ||
                    SiteData.noofcamera ||
                    "-"
                );


            /*
                LIVE CAMERA LIST
            */

            LIVECAM =
                SiteData.livecam ||
                SiteData.LiveCam ||
                SiteData.live_cameras ||
                "";


            console.log(
                "LIVECAM:",
                LIVECAM
            );


            /*
                STATUS
            */

            var status =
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


            if (status === "ACTIVE") {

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
                Render groups
            */

            RenderCameraGroups(
                LIVECAM
            );


            /*
                Start image refresh
            */

            StartImageRefresh();

        },

        error: function (xhr, status, error) {

            console.log(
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

    var dvrValue =
        $("#DVRIDDropDown").val();


    if (!dvrValue)
        return;


    var split =
        dvrValue.split("_");


    var DVRIP =
        split[0];

    var DVRPORT =
        split[1];


    if (!DVRIP || !DVRPORT)
        return;


    var ipPort =
        DVRIP + "_" + DVRPORT;


    $.ajax({

        url:
            "/LiveViewHDFCPhase/CreateNebFileHDFCPhase",

        type: "GET",

        data: {

            DVR_IPPORT: ipPort

        },

        success: function (response) {

            console.log(
                "NEB Response:",
                response
            );

        },

        error: function (xhr, status, error) {

            console.log(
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

function TimeDuration(liveDuration) {

    clearInterval(
        liveTimerInterval
    );


    let remainingSeconds =
        parseInt(
            liveDuration || 0
        ) * 60;


    const container =
        document.getElementById(
            "liveStatusContainer"
        );


    if (!container)
        return;


    /*
        IMPORTANT
        Timer card
    */

    container.innerHTML = `

        <div class="live-status-card">

            <span class="live-status-running">

                <i class="ti ti-player-play-filled"></i>

                Live View will stop after

                <span id="liveTimer">
                    00:00:00
                </span>

            </span>

        </div>

    `;


    const timerElement =
        document.getElementById(
            "liveTimer"
        );


    function UpdateTimer() {

        if (!timerElement)
            return;


        let hours =
            Math.floor(
                remainingSeconds / 3600
            );


        let minutes =
            Math.floor(
                (remainingSeconds % 3600) / 60
            );


        let seconds =
            remainingSeconds % 60;


        timerElement.textContent =

            String(hours).padStart(2, "0") +
            ":" +

            String(minutes).padStart(2, "0") +
            ":" +

            String(seconds).padStart(2, "0");

    }


    UpdateTimer();


    liveTimerInterval =
        setInterval(function () {

            remainingSeconds--;


            if (remainingSeconds < 0) {

                clearInterval(
                    liveTimerInterval
                );

                clearInterval(
                    imageRefreshInterval
                );


                container.innerHTML = `

                    <div class="live-status-card">

                        <span class="live-status-stopped">

                            <i class="ti ti-player-stop-filled"></i>

                            Live View stopped

                        </span>

                    </div>

                `;


                return;
            }


            UpdateTimer();


        }, 1000);

}


/* =========================================================
   CAMERA GROUP GENERATOR
   ========================================================= */

function RenderCameraGroups(liveCameraList) {

    const container =
        $("#cameraContainer");


    container.empty();


    if (!liveCameraList) {

        return;
    }


    let cameras;


    if (Array.isArray(liveCameraList)) {

        cameras =
            liveCameraList;

    }
    else {

        cameras =
            String(liveCameraList)
                .split(",");

    }


    cameras =
        cameras
            .map(function (x) {

                return parseInt(
                    String(x).trim()
                );

            })
            .filter(function (x) {

                return !isNaN(x);

            });


    if (cameras.length === 0)
        return;


    /*
        Camera button row
    */

    let buttonHtml = `

        <div class="camera-group-container">

            <div class="camera-group-row">

    `;


    /*
        GROUP 4 CAMERAS
    */

    for (
        let i = 0;
        i < cameras.length;
        i += GROUP_SIZE
    ) {

        let group =
            cameras.slice(
                i,
                i + GROUP_SIZE
            );


        let firstCamera =
            group[0];


        let lastCamera =
            group[group.length - 1];


        buttonHtml += `

            <div class="camera-box"
                 data-cameras="${group.join(",")}"
                 data-start-camera="${firstCamera}">

                <i class="ti ti-camera"></i>

                <span>
                    Cam ${firstCamera}-${lastCamera}
                </span>

            </div>

        `;

    }


    buttonHtml += `

            </div>

        </div>

    `;


    /*
        Preview area
    */

    let previewHtml = `

        <div id="groupCameraPreview"
             class="camera-preview-container">

            <div class="selected-camera-title">

                <i class="ti ti-camera me-2"></i>

                <span id="selectedCameraTitle">
                    Camera Group
                </span>

            </div>

            <div class="camera-image-frame"
                 id="cameraImageFrame">

            </div>

        </div>

    `;


    container.html(
        buttonHtml +
        previewHtml
    );

}


/* =========================================================
   CAMERA GROUP CLICK
   ========================================================= */

$(document).on(
    "click",
    "#cameraContainer .camera-box",
    function () {

        /*
            Remove green from all
        */

        $("#cameraContainer .camera-box")
            .removeClass("active");


        /*
            Selected button GREEN
        */

        $(this)
            .addClass("active");


        /*
            Store selected group
        */

        selectedCameraGroup =
            $(this).attr(
                "data-cameras"
            );


        console.log(
            "Selected Camera Group:",
            selectedCameraGroup
        );


        /*
            Show images
        */

        ShowCameraGroup(
            selectedCameraGroup
        );

    }
);


/* =========================================================
   SHOW CAMERA GROUP
   ========================================================= */

function ShowCameraGroup(cameraList) {

    if (!cameraList)
        return;


    var dvrValue =
        $("#DVRIDDropDown").val();


    if (!dvrValue)
        return;


    var split =
        dvrValue.split("_");


    var DVRIP =
        split[0];

    var DVRPORT =
        split[1];


    if (!DVRIP || !DVRPORT)
        return;


    var cameras =
        cameraList
            .split(",")
            .map(function (x) {

                return parseInt(
                    x.trim()
                );

            })
            .filter(function (x) {

                return !isNaN(x);

            });


    /*
        Preview container
    */

    $("#groupCameraPreview")
        .show();


    /*
        Title
    */

    if (cameras.length > 0) {

        $("#selectedCameraTitle")
            .text(
                "Camera " +
                cameras.join(" • ")
            );

    }


    /*
        Image frame
    */

    var frame =
        $("#cameraImageFrame");


    frame.empty();


    /*
        Create images
    */

    $.each(
        cameras,
        function (index, camNo) {


            var imageUrl =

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


            var card = `

                <div class="camera-image-card">

                    <div class="camera-image-title">

                        <span>

                            <i class="ti ti-camera"></i>

                            Camera ${camNo}

                        </span>

                        <div>

                            <button
                                type="button"
                                class="camera-action-btn"
                                title="Snapshot"
                                onclick="DownloadSnapshot(${camNo})">

                                <i class="ti ti-camera"></i>

                            </button>

                            <button
                                type="button"
                                class="camera-action-btn"
                                title="Expand"
                                onclick="ToggleCameraImage(this)">

                                <i class="ti ti-maximize"></i>

                            </button>

                        </div>

                    </div>


                    <div class="camera-image-wrapper">

                        <img
                            id="cameraImage${camNo}"
                            class="camera-preview"
                            src="${imageUrl}"
                            alt="Camera ${camNo}">

                    </div>

                </div>

            `;


            frame.append(card);

        }
    );

}


/* =========================================================
   REFRESH IMAGES
   ========================================================= */

function StartImageRefresh() {

    clearInterval(
        imageRefreshInterval
    );


    var dvrValue =
        $("#DVRIDDropDown").val();


    if (!dvrValue)
        return;


    if (!LIVECAM)
        return;


    function RefreshImages() {

        /*
            Only refresh selected group
        */

        if (!selectedCameraGroup)
            return;


        var split =
            dvrValue.split("_");


        var DVRIP =
            split[0];

        var DVRPORT =
            split[1];


        if (!DVRIP || !DVRPORT)
            return;


        var cameras =
            selectedCameraGroup
                .split(",")
                .map(function (x) {

                    return x.trim();

                })
                .filter(function (x) {

                    return x !== "";

                });


        $.each(
            cameras,
            function (index, camNo) {


                var image =
                    $("#cameraImage" + camNo);


                if (!image.length)
                    return;


                image.attr(

                    "src",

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
                    Date.now()

                );

            }
        );

    }


    /*
        First refresh
    */

    RefreshImages();


    /*
        Every 1 second
    */

    imageRefreshInterval =
        setInterval(
            RefreshImages,
            1000
        );

}


/* =========================================================
   SNAPSHOT
   ========================================================= */

function DownloadSnapshot(camNo) {

    var dvrValue =
        $("#DVRIDDropDown").val();


    if (!dvrValue)
        return;


    var split =
        dvrValue.split("_");


    var DVRIP =
        split[0];

    var DVRPORT =
        split[1];


    var img =
        document.getElementById(
            "cameraImage" + camNo
        );


    if (!img)
        return;


    var link =
        document.createElement("a");


    link.href =
        img.src;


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
   EXPAND CAMERA
   ========================================================= */

function ToggleCameraImage(button) {

    var card =
        $(button)
            .closest(
                ".camera-image-card"
            );


    var frame =
        $("#cameraImageFrame");


    /*
        Already expanded
    */

    if (
        card.hasClass(
            "camera-image-expanded"
        )
    ) {

        card.removeClass(
            "camera-image-expanded"
        );


        frame
            .removeClass(
                "single-camera-view"
            );


        $("#cameraImageFrame .camera-image-card")
            .show();


        $(button)
            .find("i")
            .attr(
                "class",
                "ti ti-maximize"
            );


        return;

    }


    /*
        Hide other camera cards
    */

    $("#cameraImageFrame .camera-image-card")
        .not(card)
        .hide();


    card.addClass(
        "camera-image-expanded"
    );


    frame.addClass(
        "single-camera-view"
    );


    $(button)
        .find("i")
        .attr(
            "class",
            "ti ti-minimize"
        );

}


/* =========================================================
   CLEAR CAMERA AREA
   ========================================================= */

function ClearCameraArea() {

    clearInterval(
        imageRefreshInterval
    );


    selectedCameraGroup = null;


    $("#cameraContainer")
        .empty();

}


/* =========================================================
   CLEAR LIVE VIEW
   ========================================================= */

function ClearLiveView() {

    /*
        Stop timer
    */

    clearInterval(
        liveTimerInterval
    );


    /*
        Stop image refresh
    */

    clearInterval(
        imageRefreshInterval
    );


    /*
        Reset variables
    */

    LIVECAM = null;

    selectedCameraGroup = null;


    /*
        Site information
    */

    $("#lblSiteName")
        .text("-");


    $("#lblBranchCode")
        .text("-");


    $("#lblAddress")
        .text("-");


    $("#lblCameraCount")
        .text("-");


    /*
        Status
    */

    $("#statusID")
        .removeClass(
            "status-active status-inactive"
        )
        .text("-");


    /*
        Timer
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
        Camera area
    */

    $("#cameraContainer")
        .empty();

}
