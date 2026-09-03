let ClientName;
let branchData = []
var LIVECAM;
let liveTimerInterval = null;
let expandedCard = null;
let MIP = [];
let CameraNo = 0;
let DDCamNo = "";
let IPData = "";
let imageRefreshInterval = null;




$(document).ready(function () {
   // CreateNebFilePiramal();
});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    CreateNebFilePiramal();

});

$("#showBtn").click(function () {

    CreateNebFilePiramal();
    TimeDuration(1);
    setTimeout(function () {
        RenderCameraGrid(LIVECAM);
    }, 1000)
    setTimeout(function () {
        StartImageRefresh();
    }, 1000)

});

$("#clearBtn").click(function () {
    ClearLiveView();
});

function TimeDuration(liveDuration) {

    clearInterval(liveTimerInterval);

    let remainingSeconds = parseInt(liveDuration || 0) * 60;

    const container = document.getElementById("liveStatusContainer");

    container.innerHTML = `<span class="live-status-running"> <i class="ti ti-player-play-filled me-2"></i>
            Live View will stop after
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
                    Live View stopped
                </span>
            `;

            return;
        }

        UpdateTimer();

    }, 1000);

}
function CreateNebFilePiramal()
{

    var Client_site = $("#clientDropdown").val();
    var Camera = $("#cameradropdown").val();

    DDCamNo = Camera;

    $.ajax({
        url: "/PiramalLiveView/CreateNebFilePiramal",
        type: "GET",
        dataType: "text",
        data: {
            Client_site: Client_site,
            Camera: Camera
        },
        cache: false,

        success: function (response)
        {

            console.log("Response:", response);

            if (!response)
            {
                console.log("Empty response");
                return;
            }

            var data = response.split("$");

            CameraNo = data[0];

            var dvrList = data[1];

            if (!dvrList) {
                console.log("DVR list empty");
                return;
            }

            MIP = dvrList.split("|");

            console.log("CameraNo:", CameraNo);
            console.log("MIP:", MIP);
            console.log("Selected Camera:", DDCamNo);

            StartImageRefresh();
        },

        error: function (xhr) {

            console.log("Error:", xhr.responseText);

            alert("Error While Creating Neb File!");
        }
    });
}


function RenderCameraGrid(liveCameraList)
{
    const container = $("#cameraContainer");

    container.empty();

    if (!liveCameraList)
        return;

    let cameras = liveCameraList.split(',').map(x => x.trim()).filter(x => x != "");

    let html = `<div class="camera-grid">`;

    $.each(cameras, function (index, camNo) {html += `<div class="camera-card">

                    <div class="camera-header">

                        <span class="camera-live">
                            <i class="ti ti-circle-filled"></i> LIVE
                        </span>

                        <div class="camera-actions">

                            <button class="camera-action-btn"
                                    title="Snapshot"
                                    onclick="DownloadSnapshot('${camNo}')">
                                <i class="ti ti-camera"></i>
                            </button>

                            <button class="camera-action-btn"
                                    title="Expand"
                                    onclick="ToggleCamera(this)">
                                <i class="ti ti-maximize"></i>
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

function ToggleCamera(button)
{
    const card = button.closest(".camera-card");
    const grid = document.querySelector(".camera-grid");
    const cards = grid.querySelectorAll(".camera-card");
    const icon = button.querySelector("i");

    // Restore
    if (card.classList.contains("camera-expanded"))
    {
        cards.forEach(c => c.style.display = "block");

        card.classList.remove("camera-expanded");

        icon.className = "ti ti-maximize";

        button.title = "Expand";

        expandedCard = null;

        return;
    }

    // Hide every other camera
    cards.forEach(c =>
    {

        if (c !== card) c.style.display = "none";

    });

    card.classList.add("camera-expanded");

    icon.className = "ti ti-minimize";

    button.title = "Restore";

    expandedCard = card;
}

function StartImageRefresh() {

    clearInterval(imageRefreshInterval);

    function RefreshImages() {

        if (!MIP || MIP.length === 0)
        {
            return;
        }

            MIP.forEach(function (ip_port, index)
        {

            var parts = ip_port.split("_");

            var DVRIP = parts[0];
            var DVRPORT = parts[1];

            var imagePath = "/PiramalLiveView/GetImage" + "?DVRIP=" + encodeURIComponent(DVRIP) +  "&DVRPORT=" + encodeURIComponent(DVRPORT) + "&CAMNO=" + encodeURIComponent(DDCamNo) + "&t=" + new Date().getTime();

            console.log("Image Path:", imagePath);

            $("#theImg" + (index + 1)).attr("src", imagePath);
        });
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
            Live View Stopped By User
        </span>
    `);

    $("#cameraContainer").empty();

}