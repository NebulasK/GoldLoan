let ClientName;
let branchData = []
var LIVECAM;
let liveTimerInterval = null;
let expandedCard = null;
let imageRefreshInterval = null;
let globalGUID = null;

function formatDateTimeLocal(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

$(document).ready(function () {

    let now = new Date();
    let oneMinuteBefore = new Date(now);
    oneMinuteBefore.setMinutes(oneMinuteBefore.getMinutes() - 1);

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    $("#fromDate").val(formatDateTimeLocal(oneMinuteBefore));
    $("#toDate").val(formatDateTimeLocal(now));  

    LoadDropdownData();
});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    LoadDropdownData();

});

$("#branchCodeDropDown").change(function () {

    var srno = $(this).val();
    SyncDropdowns(srno);
    LoadDVRData(srno);

});

$("#siteDropDown").change(function () {

    var srno = $(this).val();
    SyncDropdowns(srno);
    LoadDVRData(srno);

});

$("#panelIDDropDown").change(function () {

    var srno = $(this).val();
    SyncDropdowns(srno);
    LoadDVRData(srno);

});


$("#showBtn").click(function () {

    let fromDate = $("#fromDate").val();
    let toDate = $("#toDate").val();

    fromDate = fromDate.replace("T", " ") + ":00";
    toDate = toDate.replace("T", " ") + ":00";

    const from = new Date(fromDate);
    const to = new Date(toDate);

    const liveDuration = Math.floor((to - from) / (1000 * 60));

    LoadSiteInfo();
    TimeDuration(liveDuration);

    RenderCameraGrid($("#cameraDropdown").val());

    CreateNebFile(function () {
        StartImageRefresh();
    });

});


$("#clearBtn").click(function () {
    ClearLiveView();
});

function SyncDropdowns(srno) {

    $("#branchCodeDropDown").val(srno).trigger("change.select2");
    $("#siteDropDown").val(srno).trigger("change.select2");
    $("#panelIDDropDown").val(srno).trigger("change.select2");

}

function LoadDropdownData() {

    var clientSite = $("#clientDropdown").val();

    $.ajax({
        url: '/PlayBack/GetBranchList',
        type: 'GET',
        data: {
            clientSite: clientSite
        },
        success: function (response) {

            branchData = response;

            var branchDDL = $("#branchCodeDropDown");
            var siteDDL = $("#siteDropDown");
            var panelDDL = $("#panelIDDropDown");

            branchDDL.empty();
            siteDDL.empty();
            panelDDL.empty();

            branchDDL.append(new Option("Select", ""));
            siteDDL.append(new Option("Select", ""));
            panelDDL.append(new Option("Select", ""));

            $.each(response, function (i, item) {

                branchDDL.append(new Option(item.branchcode, item.srno));
                siteDDL.append(new Option(item.sitename, item.srno));
                panelDDL.append(new Option(item.panelid, item.srno));

            });

            branchDDL.val("").trigger("change.select2");
            siteDDL.val("").trigger("change.select2");
            panelDDL.val("").trigger("change.select2");

            $("#DVRIDDropDown").empty();

        },
        error: function () {
            alert("Unable to list Data.");
        }
    });
}
function LoadDVRData(SrNo) {

    $.ajax({
        url: '/PlayBack/GetDVRList',
        type: 'GET',
        data: {
            SrNo: SrNo
        },
        success: function (response) {

            var ddl = $("#DVRIDDropDown");
            ddl.empty();


            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.dvripportcam,
                        text: item.dvrname
                    })
                );

                LIVECAM = item.livecam

            });

            LoadCameraList();
        },
        error: function () {
            alert("Unable to load DVR list.");
        }
    });

}

function LoadSiteInfo() {

    var SplitedData = $("#DVRIDDropDown").val().split('_');

    var DVRIP = SplitedData[0];
    var DVRPORT = SplitedData[1];

    $.ajax({
        url: '/PlayBack/GetSiteInfo',
        type: 'GET',
        data: {
            DVRIP: DVRIP,
            DVRPORT: DVRPORT
        },
        success: function (response) {

            var SiteData = response[0];

            $("#lblSiteName").text(SiteData.sitename);
            $("#lblBranchCode").text(SiteData.branchcode);
            $("#lblAddress").text(SiteData.address);
            $("#lblCameraCount").text(SiteData.nocam);
            

            var status = SiteData.status ? SiteData.status.trim().toUpperCase() : "";

            $("#statusID")
                .removeClass("status-active status-inactive")
                .text(status);

            if (status === "ACTIVE") {
                $("#statusID").addClass("status-active");
            } else {
                $("#statusID").addClass("status-inactive");
            }

        },
        error: function () {
            alert("Unable to load Site list.");
        }
        
    });
}

function LoadCameraList() {

    var ddl = $("#cameraDropdown");

    ddl.empty();

    if (!LIVECAM || LIVECAM.trim() === "") {

        ddl.append(
            $("<option>", {
                value: "",
                text: "No Camera Available"
            })
        );

        return;
    }

    var cameras = LIVECAM.split(",");

    $.each(cameras, function (index, cam) {

        cam = cam.trim();

        ddl.append(
            $("<option>", {
                value: cam,
                text: "Camera " + cam
            })
        );

    });

}
function TimeDuration(liveDuration) {

    clearInterval(liveTimerInterval);

    let remainingSeconds = parseInt(liveDuration || 0) * 60;

    const container = document.getElementById("liveStatusContainer");

    container.innerHTML = `
        <span class="live-status-running">
            <i class="ti ti-player-play-filled me-2"></i>
            Play Back will stop after
            <span id="liveTimer">00:00:00</span>
        </span>
    `;

    const timerElement = document.getElementById("liveTimer");

    function UpdateTimer() {

        let hours = Math.floor(remainingSeconds / 3600);
        let minutes = Math.floor((remainingSeconds % 3600) / 60);
        let seconds = remainingSeconds % 60;

        timerElement.textContent =
            `${String(hours).padStart(2, '0')}:` +
            `${String(minutes).padStart(2, '0')}:` +
            `${String(seconds).padStart(2, '0')}`;
    }

    UpdateTimer();

    liveTimerInterval = setInterval(function () {

        remainingSeconds--;

        if (remainingSeconds < 0) {

            clearInterval(liveTimerInterval);
            clearInterval(imageRefreshInterval);

            container.innerHTML = `
                <span class="live-status-stopped">
                    <i class="ti ti-player-stop-filled me-2"></i>
                    Play Back stopped
                </span>
            `;

            return;
        }

        UpdateTimer();

    }, 1000);

}

function RenderCameraGrid(liveCameraList) {
    const container = $("#cameraContainer");

    container.empty();

    if (!liveCameraList)
        return;

    let cameras = liveCameraList
        .split(',')
        .map(x => x.trim())
        .filter(x => x != "");

    let html = `<div class="camera-grid">`;

    $.each(cameras, function (index, camNo) {

        html += `
            <div class="camera-card camera-expanded">

                <div class="camera-header">

                    <span class="camera-live">
                        <i class="ti ti-circle-filled"></i> PLAY BACK
                    </span>

                    <div class="camera-actions">

                        <button class="camera-action-btn"
                                title="Snapshot"
                                onclick="DownloadSnapshot('${camNo}')">
                            <i class="ti ti-camera"></i>
                        </button>

                    </div>

                </div>

                <div class="camera-image">
                    <img id="cameraImage${camNo}"
                         class="camera-preview"
                         src=""
                         alt="Camera ${camNo}">
                </div>

                <div class="camera-footer">
                    Camera ${camNo}
                </div>

            </div>`;
    });

    html += "</div>";

    container.html(html);
}


function ToggleCamera(button) {
    const card = button.closest(".camera-card");
    const grid = document.querySelector(".camera-grid");
    const cards = grid.querySelectorAll(".camera-card");
    const icon = button.querySelector("i");

    // Restore
    if (card.classList.contains("camera-expanded")) {
        cards.forEach(c => c.style.display = "block");

        card.classList.remove("camera-expanded");

        icon.className = "ti ti-maximize";

        button.title = "Expand";

        expandedCard = null;

        return;
    }

    // Hide every other camera
    cards.forEach(c => {

        if (c !== card)
            c.style.display = "none";

    });

    card.classList.add("camera-expanded");

    icon.className = "ti ti-minimize";

    button.title = "Restore";

    expandedCard = card;
}

function StartImageRefresh() {

    clearInterval(imageRefreshInterval);

    const GUID = globalGUID;

    function RefreshImages() {

        const cam = $("#cameraDropdown").val();

        if (!cam)
            return;

        const imageUrl =
            "/PlayBack/GetImage" +
            "?GUID=" + encodeURIComponent(GUID) +
            "&t=" + Date.now();

        const newImage = new Image();

        newImage.onload = function () {

            const cameraImage = document.getElementById("cameraImage" + cam);

            if (cameraImage) {
                cameraImage.src = newImage.src;
            }

        };

        newImage.onerror = function () {
            console.log("Failed to load camera image:", imageUrl);
        };

        newImage.src = imageUrl;
    }

    RefreshImages();

    imageRefreshInterval = setInterval(RefreshImages, 1000);
}

function DownloadSnapshot(camNo) {

    const split = $("#DVRIDDropDown").val().split('_');

    const DVRIP = split[0];
    const DVRPORT = split[1];

    const img = document.getElementById("cameraImage" + camNo);

    if (!img || !img.src)
        return;

    const link = document.createElement("a");

    link.href = img.src;

    link.download = `${DVRIP}_${DVRPORT}_Camera${camNo}.jpg`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);
}

function ClearLiveView() {

    clearInterval(liveTimerInterval);
    clearInterval(imageRefreshInterval);

    expandedCard = null;
    LIVECAM = null;

    $("#lblSiteName").text("-");
    $("#lblBranchCode").text("-");
    $("#lblAddress").text("-");
    $("#lblCameraCount").text("-");

    $("#statusID")
        .removeClass("status-active status-inactive")
        .text("-");

    $("#liveStatusContainer").html(`
        <span class="text-secondary">
            <i class="ti ti-player-pause"></i>
            PlayBack Stopped By User
        </span>
    `);

    $("#cameraContainer").empty();

}

function CreateGuid() {
    function _p8(s) {
        var p = (Math.random().toString(16) + "000000000").substr(2, 8);
        return s ? "-" + p.substr(0, 4) + "-" + p.substr(4, 4) : p;
    }
    return _p8() + _p8(true) + _p8(true) + _p8();
}

function CreateNebFile(callback) {

    var SplitedData = $("#DVRIDDropDown").val().split('_');

    let fromDate = $("#fromDate").val();
    let toDate = $("#toDate").val();

    let CamNo = $("#cameraDropdown").val();

    if (fromDate || toDate) {
        fromDate = fromDate.replace("T", " ") + ":00";
        toDate = toDate.replace("T", " ") + ":00";
    }

    globalGUID = CreateGuid();

    var DVRIP = SplitedData[0];
    var DVRPORT = SplitedData[1];
    var TicketData = fromDate + "|" + toDate + "|" + globalGUID;

    $.ajax({
        url: '/PlayBack/CreateNebPlaybackFile',
        type: 'GET',
        data: {
            DVR_IPPORT: DVRIP + "_" + DVRPORT + "_" + CamNo,
            TicketData: TicketData
        },
        success: function (response) {

            if (callback)
                callback();

        },
        error: function () {
            alert("Error While Creating Neb File !");
        }
    });
}
