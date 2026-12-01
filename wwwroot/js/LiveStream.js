let ClientName;
let branchData = [];
var LIVECAM;
let liveTimerInterval = null;
let expandedCard = null;
let imageRefreshInterval = null;
const STREAM_BASE_URL = window.cameraStreamBaseUrl || "";
let DVRIP = "";
let DVRPORT = "";
let ALL_LIVECAM = [];
let autoPlayIndex = 0;
let autoPlayActive = false;
const AUTO_PLAY_BATCH_SIZE = 4;
const AUTO_PLAY_DURATION = 3;
let siteInfoLoadedForDVR = "";
let isDVRInfoLoading = false;
let siteInfoRequestId = 0;


// =====================================================
// DOCUMENT READY
// =====================================================
$(document).ready(function () {

    // Auto Play switch
    $(document).off("change.autoPlay", "#switch").on("change.autoPlay", "#switch", function () {
        toggleDropdowns();
        if (this.checked) {
            if (ALL_LIVECAM.length > 0) {
                StartAutoPlay();
            }
        }
        else {
            autoPlayActive = false;
            clearInterval(liveTimerInterval);

            if (ALL_LIVECAM.length > 0) {
                ApplySelectedCameraLayout();
            }
        }
    });

    // Layout dropdown change
    $("#cameraLayoutDropdown").off("change.layout").on("change.layout", function () {
        const selectedLayout = $(this).val();
        $("#customCameraLayout").toggle(selectedLayout === "custom");
        // Always show total API camera count
        UpdateLiveCameraCount();
        if (selectedLayout !== "custom") {
            ApplySelectedCameraLayout();
        }
    });

    // Custom layout change
    $("#customCameraLayout").off("change.customLayout").on("change.customLayout", function () {
        if ($("#cameraLayoutDropdown").val() === "custom") {
            // Always show total API camera count
            UpdateLiveCameraCount();
            ApplySelectedCameraLayout();
        }
    });

    // Client change
    $("#clientDropdown").on("change", function () {
        sessionStorage.setItem("selectedClient", $(this).val());
        ResetDVRInformation();
        $("#cameraLayoutDropdown").empty().append(new Option("Select Layout", "")).val("").trigger("change.select2");
        $("#customCameraLayout").val("").hide();
        LoadDropdownData();
    });

    // Branch / Site / Panel change
    $("#branchCodeDropDown, #siteDropDown, #panelIDDropDown").on("change", function () {
        const srno = $(this).val();
        SyncDropdowns(srno);
        ResetDVRInformation();
        LoadDVRData(srno);
    });

    // DVR change
    $("#DVRIDDropDown").off("change.loadCameras").on("change.loadCameras", function () {
        const selectedDVR = $(this).val();
        ResetDVRInformation();
        if (!selectedDVR) {
            return;
        }
        LoadSiteInfo();
    });

    // Show button
    $("#showBtn").off("click.showLiveView").on("click.showLiveView", function () {
        const selectedDVR = $("#DVRIDDropDown").val();
        if (!selectedDVR) {
            alert("Please select DVR.");
            return;
        }

        if (isDVRInfoLoading) {
            alert("Please wait. DVR camera information is loading.");
            return;
        }

        if (siteInfoLoadedForDVR !== selectedDVR || !ALL_LIVECAM || ALL_LIVECAM.length === 0) {
            alert("Please wait for the selected DVR camera information to load.");
            return;
        }

        StopVideoStreams();
        clearInterval(liveTimerInterval);
        autoPlayActive = false;
        autoPlayIndex = 0;
        CreateNebFile();

        if ($("#switch").prop("checked")) {
            StartAutoPlay();
            return;
        }
        ApplySelectedCameraLayout();
    });

    // Clear button
    $("#clearBtn").on("click", function () {
        ClearLiveView();
        $("#switch").prop("checked", false);
        toggleDropdowns();
    });

    toggleDropdowns();
    LoadDropdownData();
});

// =====================================================
// RESET DVR INFORMATION
// =====================================================
function ResetDVRInformation() {
    siteInfoRequestId++;
    siteInfoLoadedForDVR = "";
    isDVRInfoLoading = false;
    StopVideoStreams();
    clearInterval(liveTimerInterval);
    DVRIP = "";
    DVRPORT = "";
    LIVECAM = null;
    ALL_LIVECAM = [];
    autoPlayIndex = 0;
    autoPlayActive = false;

    $("#cameraDropdown").empty();
    $("#cameraLayoutDropdown").empty().append(new Option("Select Layout", "")).val("").trigger("change.select2");
    $("#customCameraLayout").val("").hide();
    $("#cameraContainer").empty();
    $("#lblSiteName").text("-");
    $("#lblBranchCode").text("-");
    $("#lblAddress").text("-");
    $("#lblCameraCount").text("-");
    $("#lblliveCount").text("-");
    $("#statusID").removeClass("status-active status-inactive").text("-");
}

// =====================================================
// APPLY SELECTED CAMERA LAYOUT
// =====================================================
function ApplySelectedCameraLayout() {
    if ($("#switch").prop("checked") || autoPlayActive) {
        return;
    }

    if (!ALL_LIVECAM || ALL_LIVECAM.length === 0) {
        return;
    }

    if (!DVRIP || !DVRPORT) {
        return;
    }

    const layout = GetCameraLayout(ALL_LIVECAM.length);

    if (!layout) {
        return;
    }

    StopVideoStreams();
    clearInterval(liveTimerInterval);
    expandedCard = null;
    LIVECAM = ALL_LIVECAM.slice(0, layout.capacity).join(",");
    RenderCameraGrid(LIVECAM, layout);
    StartVideoStreams();
    TimeDuration(3);
}

// =====================================================
// ENABLE / DISABLE DROPDOWNS
// =====================================================
function toggleDropdowns() {
    const disabled = $("#switch").prop("checked");
    [
        "clientDropdown",
        "branchCodeDropDown",
        "siteDropDown",
        "panelIDDropDown",
        "DVRIDDropDown",
        "cameraLayoutDropdown",
        "customCameraLayout"
    ].forEach(function (id) {
        const element = document.getElementById(id);
        if (!element) return;
        element.disabled = disabled;
        if ($(element).hasClass("select2-hidden-accessible")) {
            $(element).trigger("change.select2");
        }
    });
}


// =====================================================
// SYNCHRONIZE DROPDOWNS
// =====================================================
function SyncDropdowns(srno) {
    $("#branchCodeDropDown").val(srno).trigger("change.select2");
    $("#siteDropDown").val(srno).trigger("change.select2");
    $("#panelIDDropDown").val(srno).trigger("change.select2");
}

// =====================================================
// LOAD DROPDOWN DATA
// =====================================================
function LoadDropdownData() {
    var clientSite = $("#clientDropdown").val();
    $.ajax({
        url: '/LiveView/GetBranchList',
        type: 'GET',
        data: { clientSite: clientSite },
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

            $("#DVRIDDropDown").empty().append(new Option("Select DVR", "")).val("").trigger("change.select2");

            ResetDVRInformation();
        },
        error: function () {
            alert("Unable to list Data.");
        }
    });
}


// =====================================================
// LOAD DVR DATA
// =====================================================

function LoadDVRData(SrNo) {
    ResetDVRInformation();
    const ddl = $("#DVRIDDropDown");
    ddl.empty();
    ddl.append(new Option("Select DVR", ""));
    if (!SrNo) {
        return;
    }

    $.ajax({
        url: '/LiveView/GetDVRList',
        type: 'GET',
        data: { SrNo: SrNo },
        success: function (response) {
            if ($("#branchCodeDropDown").val() !== String(SrNo) && $("#siteDropDown").val() !== String(SrNo) && $("#panelIDDropDown").val() !== String(SrNo)) {
                return;
            }

            ddl.empty();
            ddl.append(new Option("Select DVR", ""));

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.dvripportcam,
                        text: item.dvrname
                    })
                );
            });
            ddl.val("").trigger("change.select2");
        },
        error: function () {
            alert("Unable to load DVR list.");
        }
    });
}

// =====================================================
// LOAD SITE INFORMATION
// =====================================================
function LoadSiteInfo(callback) {
    const selectedDVR = $("#DVRIDDropDown").val();
    if (!selectedDVR) {
        return;
    }

    const parts = selectedDVR.split("_");

    if (parts.length < 2) {
        alert("Invalid DVR information.");
        return;
    }

    DVRIP = parts[0];
    DVRPORT = parts[1];
    const currentRequestId = ++siteInfoRequestId;
    isDVRInfoLoading = true;
    siteInfoLoadedForDVR = "";

    $.ajax({
        url: "/LiveView/GetSiteInfo",
        type: "GET",
        data: {
            DVRIP: DVRIP,
            DVRPORT: DVRPORT
        },
        success: function (response) {
            if (currentRequestId !== siteInfoRequestId || $("#DVRIDDropDown").val() !== selectedDVR) {
                return;
            }

            if (!response || response.length === 0) {
                isDVRInfoLoading = false;
                ResetDVRInformation();
                alert("Site information not found.");
                return;
            }

            const siteData = response[0];
            $("#lblSiteName").text(siteData.sitename);
            $("#lblBranchCode").text(siteData.branchcode);
            $("#lblAddress").text(siteData.address);
            $("#lblCameraCount").text(siteData.nocam);

            // Get all cameras from API
            ALL_LIVECAM = siteData.livecam ? siteData.livecam.split(",").map(x => x.trim()).filter(x => x !== "") : [];
            LIVECAM = ALL_LIVECAM.join(",");

            // Bind layout dropdown using total API camera count
            BindCameraLayout(ALL_LIVECAM.length);

            // Always display total API camera count
            UpdateLiveCameraCount();
            LoadCameraList();

            const status = siteData.status ? siteData.status.trim().toUpperCase() : "";
            $("#statusID").removeClass("status-active status-inactive").text(status);
            $("#statusID").addClass(status === "ACTIVE" ? "status-active" : "status-inactive");
            siteInfoLoadedForDVR = selectedDVR;
            isDVRInfoLoading = false;

            if (typeof callback === "function") {
                callback();
            }
        },
        error: function () {
            if (currentRequestId !== siteInfoRequestId) {
                return;
            }
            isDVRInfoLoading = false;
            siteInfoLoadedForDVR = "";
            alert("Unable to load site information.");
        }
    });
}

// =====================================================
// TIMER
// =====================================================
function TimeDuration(liveDuration, onComplete, nowPlayingText = "") {
    clearInterval(liveTimerInterval);
    let remainingSeconds = parseInt(liveDuration || 0, 10) * 60;
    const container = document.getElementById("liveStatusContainer");
    if (!container) return;
    const autoPlayChecked = $("#switch").prop("checked");
    container.innerHTML = `
        <div class="live-status-row"
             style="display:flex; align-items:center; justify-content:space-between; gap:16px; width:100%; flex-wrap:wrap;">
            <span class="live-status-running" style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <i class="ti ti-player-play-filled me-2"></i>
                Live View will stop after
                <span id="liveTimer">00:00:00</span>
                ${nowPlayingText
            ? `<span id="nowPlayingCamera" style="margin-left:8px; font-weight:600; color:#198754;">
                            [${nowPlayingText}]
                       </span>`: ""
        }
            </span>
            <div class="info-item auto-play-status-item" style="display:flex; align-items:center; gap:10px; margin-left:auto;">
                <div class="info-title" style="margin:0;">
                    Auto Play
                </div>
                <div class="info-value">
                    <div class="auto-play-control">
                        <label class="auto-play-switch">
                            <input type="checkbox" id="switch" role="switch" ${autoPlayChecked ? "checked" : ""}>
                            <span class="auto-play-slider"></span>
                        </label>
                    </div>
                </div>
            </div>
        </div>`;

    const timerElement = document.getElementById("liveTimer");

    function updateTimer() {
        const hours = Math.floor(remainingSeconds / 3600);
        const minutes = Math.floor((remainingSeconds % 3600) / 60);
        const seconds = remainingSeconds % 60;
        timerElement.textContent = `${String(hours).padStart(2, "0")}:` + `${String(minutes).padStart(2, "0")}:` + `${String(seconds).padStart(2, "0")}`;
    }

    updateTimer();
    liveTimerInterval = setInterval(function () {
        remainingSeconds--;
        if (remainingSeconds <= 0) {
            clearInterval(liveTimerInterval);
            if (typeof onComplete === "function") {
                onComplete();
            } else {
                StopVideoStreams();
                container.innerHTML = `
                    <span class="live-status-stopped">
                        <i class="ti ti-player-stop-filled me-2"></i>
                        Live View stopped
                    </span>`;
            }
            return;
        }
        updateTimer();
    }, 1000);
}

// =====================================================
// CREATE NEB FILE
// =====================================================
function CreateNebFile() {
    var selectedDVR = $("#DVRIDDropDown").val();
    if (!selectedDVR) return;
    var SplitedData = selectedDVR.split('_');
    var DVRIP = SplitedData[0];
    var DVRPORT = SplitedData[1];

    $.ajax({
        url: '/LiveView/CreateNebFile',
        type: 'GET',
        data: { DVR_IPPORT: DVRIP + "_" + DVRPORT },
        success: function (response) {
        },
        error: function () {
            alert("Error While Creating Neb File !");
        }
    });
}

// =====================================================
// LOAD CAMERA LIST
// =====================================================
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
        if (cam === "") return;
        ddl.append(
            $("<option>", {
                value: cam,
                text: "Camera " + cam
            })
        );
    });
}

// =====================================================
// BIND CAMERA LAYOUT DROPDOWN
// =====================================================
function BindCameraLayout(cameraCount) {
    const ddl = $("#cameraLayoutDropdown");
    ddl.empty();
    ddl.append(new Option("Select Layout", ""));
    for (let i = 1; i <= cameraCount; i++) {
        const value = i === 1 ? "1" : "1*" + i;

        // Display 1, 1-2, 1-3, 1-4...
        // Keep original internal values unchanged.
        const displayText = i === 1 ? "1" : "1-" + i;
        ddl.append(new Option(displayText, value));
    }

    const defaultColumns = Math.min(cameraCount, 4);
    ddl.val(defaultColumns <= 1 ? "1" : "1*" + defaultColumns);
    $("#customCameraLayout").val("").hide();
    ddl.trigger("change.select2");
}

// =====================================================
// UPDATE LIVE CAMERA COUNT
// =====================================================
function UpdateLiveCameraCount() {
    // Always display total cameras received from API.
    // Do not calculate this value from the selected layout.
    const totalLiveCameraCount = Array.isArray(ALL_LIVECAM) ? ALL_LIVECAM.length : 0;
    $("#lblliveCount").text(totalLiveCameraCount);
}

// =====================================================
// GET CAMERA LAYOUT
// =====================================================
function GetCameraLayout(cameraCount) {
    const selectedLayout = $("#cameraLayoutDropdown").val();
    if (!selectedLayout) {
        alert("Please select camera layout.");
        return null;
    }

    let rows = 1;
    let columns = 1;
    let capacity = 1;

    // CUSTOM LAYOUT
    if (selectedLayout === "custom") {
        const customValue = $("#customCameraLayout").val().trim();
        const parts = customValue.split("*");
        if (parts.length !== 2 || !/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) {
            alert("Enter custom layout like 2*2 or 2*4.");
            return null;
        }

        rows = parseInt(parts[0], 10);
        columns = parseInt(parts[1], 10);

        if (rows < 1 || columns < 1 || rows > 20 || columns > 4) {
            alert("Rows must be between 1 and 20, and columns must be between 1 and 4.");
            return null;
        }

        capacity = rows * columns;
    }
    // NORMAL LAYOUT
    else {
        if (selectedLayout === "1") {
            capacity = 1;
        } else {
            const parts = selectedLayout.split("*");
            if (parts.length !== 2 || parts[0] !== "1" || !/^\d+$/.test(parts[1])) {
                alert("Invalid camera layout.");
                return null;
            }
            capacity = parseInt(parts[1], 10);
        }
        // Always keep 4 columns for normal layouts
        columns = 4;
        // Rows depend on selected layout capacity
        rows = Math.ceil(capacity / columns);
    }
    return {
        rows: rows,
        columns: columns,
        capacity: Math.min(capacity, cameraCount)
    };
}

// =====================================================
// RENDER CAMERA GRID
// =====================================================
function RenderCameraGrid(liveCameraList, layout) {
    const container = $("#cameraContainer");
    container.empty();
    if (!liveCameraList) return;
    const cameras = liveCameraList.split(",").map(x => x.trim()).filter(x => x !== "");
    // Determine grid columns
    const columns = layout && layout.fixedSlots ? AUTO_PLAY_BATCH_SIZE : (layout && layout.columns ? layout.columns : 4);
    // Determine grid rows
    const rows = layout && layout.fixedSlots ? 1 : (layout && layout.rows ? layout.rows : Math.ceil(cameras.length / columns));
    // Reserve every grid position
    const totalSlots = rows * columns;
    const blankSlots = Math.max(0, totalSlots - cameras.length);
    let html = `<div class="camera-grid" style="display: grid !important; grid-template-columns: repeat(${columns}, minmax(0, 1fr)) !important; grid-template-rows: repeat(${rows}, auto); grid-auto-flow: row; width: 100%;">`;

    // Render actual camera cards
    $.each(cameras, function (index, camNo) {
        html += `
            <div class="camera-card">
                <div class="camera-header">
                    <span class="camera-live">
                        <i class="ti ti-circle-filled"></i> LIVE
                    </span>
                    <div class="camera-actions">
                        <button class="camera-action-btn" title="Expand" onclick="ToggleCamera(this)">
                            <i class="ti ti-maximize"></i>
                        </button>
                    </div>
                </div>
                <div class="camera-image">
                    <iframe id="cameraFrame${camNo}" class="camera-preview" title="Camera ${camNo}" allow="autoplay" loading="eager" src="about:blank">
                    </iframe>
                </div>
                <div class="camera-footer">
                    Camera ${camNo}
                </div>
            </div>
        `;
    });

    // Add invisible blank positions
    for (let i = 0; i < blankSlots; i++) {
        html += `<div class="camera-card camera-empty-slot" aria-hidden="true" style=" visibility: hidden; pointer-events: none;"></div>`;
    }

    html += "</div>";
    container.html(html);
}

// =====================================================
// START AUTO PLAY
// =====================================================
function StartAutoPlay() {
    if (!ALL_LIVECAM.length) {
        alert("No cameras available.");
        return;
    }

    clearInterval(liveTimerInterval);
    autoPlayActive = true;
    autoPlayIndex = 0;
    LoadAutoPlayBatch();
}

// =====================================================
// LOAD AUTO PLAY BATCH
// =====================================================
function LoadAutoPlayBatch() {
    if (!autoPlayActive || !$("#switch").prop("checked")) {
        return;
    }

    StopVideoStreams();

    // Restart from the first camera after reaching the end
    if (autoPlayIndex >= ALL_LIVECAM.length) {
        autoPlayIndex = 0;
    }

    // Get next 4 cameras
    const batch = ALL_LIVECAM.slice(autoPlayIndex, autoPlayIndex + AUTO_PLAY_BATCH_SIZE);
    if (!batch.length) return;
    LIVECAM = batch.join(",");

    // Display camera grid
    RenderCameraGrid(LIVECAM, {
        rows: 1,
        columns: AUTO_PLAY_BATCH_SIZE,
        capacity: AUTO_PLAY_BATCH_SIZE,
        fixedSlots: true
    });

    // Start camera streams
    StartVideoStreams();

    // Calculate currently playing camera range
    const firstCamera = batch[0];
    const lastCamera = batch[batch.length - 1];
    const nowPlayingText = `Now Playing camera ${firstCamera} to ${lastCamera}`;

    // Move index to next batch
    autoPlayIndex += AUTO_PLAY_BATCH_SIZE;

    // Start timer and show currently playing cameras
    TimeDuration(AUTO_PLAY_DURATION, function () {
        if (autoPlayActive && $("#switch").prop("checked")) {
            LoadAutoPlayBatch();
        }
    },
        nowPlayingText
    );
}

// =====================================================
// START VIDEO STREAMS
// =====================================================
function StartVideoStreams() {
    StopVideoStreams();
    if (!LIVECAM || !DVRIP || !DVRPORT) {
        console.warn("Camera information is missing.");
        return;
    }
    const cameras = LIVECAM.split(",").map(x => x.trim()).filter(x => x !== "");
    cameras.forEach(function (camNo) {
        const cameraFrame = document.getElementById("cameraFrame" + camNo);
        if (!cameraFrame) return;

        const streamUrl = STREAM_BASE_URL + encodeURIComponent(DVRIP) + "_" + encodeURIComponent(DVRPORT) + "_Cam" + encodeURIComponent(camNo);
        cameraFrame.src = streamUrl;
    });
}

// =====================================================
// STOP VIDEO STREAMS
// =====================================================
function StopVideoStreams() {
    document.querySelectorAll("#cameraContainer iframe").forEach(function (frame) {
        frame.src = "about:blank";
    });
}

// =====================================================
// EXPAND / RESTORE CAMERA
// =====================================================
function ToggleCamera(button) {
    const card = button.closest(".camera-card");
    const grid = document.querySelector(".camera-grid");
    if (!grid) return;
    const cards = grid.querySelectorAll(".camera-card:not(.camera-empty-slot)");
    const icon = button.querySelector("i");
    if (card.classList.contains("camera-expanded")) {
        cards.forEach(function (c) {
            c.style.display = "";
        });
        card.classList.remove("camera-expanded");
        icon.className = "ti ti-maximize";
        button.title = "Expand";
        expandedCard = null;
        return;
    }

    cards.forEach(function (c) {
        if (c !== card) {
            c.style.display = "none";
        }
    });

    card.classList.add("camera-expanded");
    icon.className = "ti ti-minimize";
    button.title = "Restore";
    expandedCard = card;
}

// =====================================================
// IMAGE REFRESH
// =====================================================
function StartImageRefresh() {
    clearInterval(imageRefreshInterval);
    StartVideoStreams();
}

// =====================================================
// SNAPSHOT
// =====================================================
function DownloadSnapshot(camNo) {
    const selectedDVR = $("#DVRIDDropDown").val();
    if (!selectedDVR) return;
    const split = selectedDVR.split('_');
    const DVRIP = split[0];
    const DVRPORT = split[1];
    const img = document.getElementById("cameraImage" + camNo);

    if (!img || !img.src) {
        alert("Snapshot is not available from the current iframe.");
        return;
    }

    const link = document.createElement("a");
    link.href = img.src;
    link.download = `${DVRIP}_${DVRPORT}_Camera${camNo}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// =====================================================
// CLEAR LIVE VIEW
// =====================================================
function ClearLiveView() {
    clearInterval(liveTimerInterval);
    clearInterval(imageRefreshInterval);
    StopVideoStreams();
    expandedCard = null;
    LIVECAM = null;
    ALL_LIVECAM = [];
    autoPlayIndex = 0;
    autoPlayActive = false;
    // Invalidate pending DVR requests
    siteInfoRequestId++;
    siteInfoLoadedForDVR = "";
    isDVRInfoLoading = false;
    $("#cameraLayoutDropdown").val("").trigger("change.select2");
    $("#customCameraLayout").val("").hide();
    DVRIP = "";
    DVRPORT = "";
    $("#lblSiteName").text("-");
    $("#lblBranchCode").text("-");
    $("#lblAddress").text("-");
    $("#lblCameraCount").text("-");
    $("#lblliveCount").text("-");
    $("#statusID").removeClass("status-active status-inactive").text("-");
    $("#liveStatusContainer").html(`
        <span class="text-secondary">
            <i class="ti ti-player-pause"></i>
            Live View Stopped By User
        </span>
    `);
    $("#cameraContainer").empty();
    $("#cameraDropdown").empty();
}