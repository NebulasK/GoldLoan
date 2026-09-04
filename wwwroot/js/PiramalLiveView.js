
let ClientName = "";
let LIVECAM = null;
let liveTimerInterval = null;
let imageRefreshTimer = null;
let imageRefreshInterval = null;
let expandedCard = null;
let MIP = [];
let CameraNo = 0;
let DDCamNo = "";
let IPData = "";
let currentClient = "";
let currentCamera = "";
const LIVE_VIEW_DURATION_MINUTES = 3;
const IMAGE_REFRESH_INTERVAL = 2000;

$(document).ready(function ()
{

    $("#clientDropdown").val("Piramal_MFI");
    $("#cameradropdown").val("1");
    ClearLiveView(false);
});

    $("#clientDropdown").on("change", function ()
{

    currentClient = $(this).val();
    // Stop previous live view
    StopAllTimers();
    // Clear camera grid
    $("#cameraGrid").empty();
    // Clear status
    $("#liveStatusContainer").empty();
        // Reset variables
        LIVECAM = null;
        MIP = [];
        CameraNo = 0;
        DDCamNo = "";
        IPData = "";
        expandedCard = null;
});

$("#cameradropdown").on("change", function ()
{
    currentCamera = $(this).val();
});

$("#showBtn").on("click", function ()
{
    const client = $("#clientDropdown").val();
    const camera = $("#cameradropdown").val();

        if (!client)
    {
        showMessage("Please select client.", "warning");
        return;
    }

    if (!camera)
    {
        showMessage("Please select camera.","warning");
        return;
    }

    currentClient = client;
    currentCamera = camera;
    StopAllTimers();
    expandedCard = null;
    $("#cameraGrid").empty();
    $("#liveStatusContainer").empty();

    loadCamera(client,camera);

});

// CLEAR BUTTON
$("#clearBtn").on("click", function ()
{
    ClearLiveView(true);
});

// LOAD CAMERA
function loadCamera(client, camera)
{
    showLoader();
    $.ajax({

            url: "/PiramalLiveView/CreateNebFilePiramal",
            type: "GET",
            data:
            {
                Client_site: client,
                Camera: camera
            },
        cache: false,
        success: function (response)
        {
            if (!response)
            {
                hideLoader();
                showMessage("No DVR data found.","warning");
                return;
            }

            const responseText = response.toString();
            const parts =responseText.split("$");
            if (parts.length < 2)
            {
                hideLoader();
                showMessage( "Invalid DVR response.","danger");
                return;
            }

            CameraNo = parseInt( parts[0], 10) || 0;
            IPData =parts[1] || "";
            IPData =IPData.trim();

            if (IPData !== "")
            {
                MIP = IPData.split("|").map(function (x)

                {
                    return x.trim();
                })
                .filter(function (x)
                {
                    return x !== "";

                });

            }
            else
            {

                MIP = [];

            }

            DDCamNo =camera;
                if (MIP.length === 0)
            {
                hideLoader();
                showMessage("No DVR found for selected client.", "warning");
                return;
            }
            createCameraDashboard();
            hideLoader();
        },

        error: function (xhr, status,error)
        {
            hideLoader();
            console.error("CreateNebFilePiramal Error:", xhr.responseText || error);
            showMessage( "Error while creating NEB file.", "danger");

        }
    });
}

function createCameraDashboard()
{
    const container = $("#cameraGrid");
    container.empty();
    if (!MIP || MIP.length === 0)
    {
        return;
    }
    let html = "";
    $.each(MIP, function (index, dvrData)

    {
            const split =dvrData.split("_");
            const dvrIp =split[0] || "";
            const dvrPort =split[1] || "";
            const cardIndex =index + 1;

            html += ` <div class="camera-card" data-dvr-ip="${escapeHtml(dvrIp)}" data-dvr-port="${escapeHtml(dvrPort)}">
                        <div class="camera-header">
                        <div class="camera-actions">
                            <span class="camera-live"><i class="ti ti-circle-filled"></i> LIVE </span>
                            <button type="button" class="camera-action-btn" title="Snapshot" onclick="DownloadSnapshot(${cardIndex})" >
                             <i class="ti ti-camera"></i>
                            </button>
                            <button
                                type="button" class="camera-action-btn" title="Expand" onclick="ToggleCamera(this)">
                                <i class="ti ti-maximize"></i>
                            </button>
                        </div>
                    </div>
                    <div class="camera-image">
                        <img id="cameraImage${cardIndex}" class="camera-preview" src="" alt="Camera ${escapeHtml(DDCamNo)}">
                    </div>

                    <div class="camera-footer">
                        Camera ${escapeHtml(DDCamNo)}
                        <br>
                    </div>
                </div>
            `;
        }
    );

    container.html(html);
    RefreshImages();
    StartImageRefresh();
    TimeDuration(LIVE_VIEW_DURATION_MINUTES);
}

function GetCameraImageUrl(DVRIP,DVRPORT,CAMNO)
{
    return "/PiramalLiveView/GetImage" + "?DVRIP=" + encodeURIComponent(DVRIP) + "&DVRPORT="  + encodeURIComponent(DVRPORT) + "&CAMNO=" + encodeURIComponent(CAMNO) + "&t="  + Date.now();
}

function RefreshImages()
{
    if (!MIP || MIP.length === 0)
    {

        return;
    }

    $.each( MIP,function ( index, dvrData)
    {
            const split = dvrData.split("_");
            const DVRIP = split[0] || "";
            const DVRPORT = split[1] || "";
            if (!DVRIP || !DVRPORT)
            {
                return;
            }
            const imageUrl =GetCameraImageUrl(DVRIP,DVRPORT,DDCamNo);
            $("#cameraImage" + (index + 1)).attr("src",imageUrl);

     }
    );
}
function StartImageRefresh()
{
    // Stop previous refresh
    clearRefreshTimer();

    if (!MIP || MIP.length === 0)
    {
        return;
    }

    RefreshImages();

    imageRefreshTimer = setInterval(function ()
    {
        if (liveTimerInterval === null)
        {
            return;
        }
        RefreshImages();
    },
            IMAGE_REFRESH_INTERVAL);
}

function clearRefreshTimer()
{
    if (imageRefreshTimer !== null)
    {
        clearInterval(imageRefreshTimer);
        imageRefreshTimer = null;
    }

    if (imageRefreshInterval !== null)
    {
        clearInterval(imageRefreshInterval);
        imageRefreshInterval = null;
    }
}

function TimeDuration(liveDuration)
{

    if (liveTimerInterval !== null)
    {
        clearInterval( liveTimerInterval );
        liveTimerInterval = null;
    }

    const durationMinutes =parseInt(liveDuration,10) || 0;
    let remainingSeconds = durationMinutes * 60;
    const container =document.getElementById("liveStatusContainer");
    if (!container)
    {

        return;
    }

    container.innerHTML = `<div class="live-status-card">
                           <span class="live-status-running">
                           <i class="ti ti-player-play-filled"></i> Live View will stop after <span id="liveTimer"> 00:00:00</span></span>
                           </div>`;

    const timerElement =document.getElementById("liveTimer");
    if (!timerElement)
    {

        return;
    }

    function UpdateTimer()
    {
        const hours = Math.floor(remainingSeconds / 3600);
        const minutes = Math.floor((remainingSeconds % 3600) / 60);
        const seconds = remainingSeconds % 60;
        timerElement.textContent = String(hours).padStart(2,"0") + ":" + String(minutes).padStart( 2,"0") + ":" + String(seconds).padStart( 2,"0");

    }

    UpdateTimer();

    liveTimerInterval =setInterval(
    function ()
    {
       remainingSeconds--;
       if (remainingSeconds <= 0)
       {
           remainingSeconds = 0;
            UpdateTimer();
            clearInterval(liveTimerInterval);
            liveTimerInterval = null;
            clearRefreshTimer();
                    container.innerHTML = `

                        <div class="live-status-card">

                            <span class="live-status-stopped">

                                <i class="ti ti-player-stop-filled"></i>Live View stopped </span>

                        </div>`;

                    return;
         }

        UpdateTimer();
     },
          1000);

}

function ToggleCamera(button)
{
    const card =button.closest(".camera-card");
    if (!card)
    {

        return;
    }
    const grid = document.querySelector( "#cameraGrid");
    if (!grid)
    {

        return;
    }

    const cards =grid.querySelectorAll( ".camera-card" );
    const icon =button.querySelector( "i");

    if (card.classList.contains("camera-expanded"))
    {
        cards.forEach(function (c) {c.style.display = "block";}
    );
        card.classList.remove("camera-expanded");
        if (icon)
        {
            icon.className = "ti ti-maximize";

        }
        button.title ="Expand";
        expandedCard =null;
        return;
    }

            cards.forEach(function (c)
        {
            if (c !== card) { c.style.display ="none";

        }

        }
    );

    card.classList.add("camera-expanded" );

    if (icon)
    {
        icon.className ="ti ti-minimize";
    }

    button.title = "Restore";
    expandedCard =card;
}

function DownloadSnapshot(cardIndex)
{

    if (!MIP || !MIP[cardIndex - 1])
    {

        return;
    }
    const dvrData =MIP[cardIndex - 1];
    const split = dvrData.split("_");
    const DVRIP =split[0] || "";
    const DVRPORT =split[1] || "";


    if (!DVRIP ||!DVRPORT )
    {

        return;
    }
    const img = document.getElementById("cameraImage" + cardIndex );
    if ( !img ||!img.src )
    {

        return;
    }

    const link = document.createElement("a");
    link.href =img.src;
    link.download =`${DVRIP}_${DVRPORT}_Camera${DDCamNo}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function ClearLiveView(showStoppedMessage = true)
{

    StopAllTimers();

    LIVECAM = null;
    MIP = [];
    CameraNo = 0;
    DDCamNo = "";
    IPData = "";
    expandedCard = null;
    currentClient = "";
    currentCamera = "";

    // Clear camera grid

    $("#cameraGrid").empty();

    // Clear timer/status

    if (showStoppedMessage)
    {

        $("#liveStatusContainer").html(`

            <div class="live-status-card">

                <span class="live-status-stopped">

                    <i class="ti ti-player-pause"></i>

                    Live View stopped by user

                </span>

            </div>

        `);

    }
    else
    {

        $("#liveStatusContainer").empty();

    }

    $("#clientDropdown").val("Piramal_MFI");
    $("#cameradropdown").val("1");

}

function StopAllTimers() {

    if ( liveTimerInterval !== null)
    {

        clearInterval(liveTimerInterval);
        liveTimerInterval = null;

    }

    clearRefreshTimer();

}

function showLoader() { $("#pageLoader").css( "display", "flex" );

}

function hideLoader()
{

    $("#pageLoader").hide();

}

function showMessage(message, type)
{
    console.log(type + ": " + message);
}

function escapeHtml(value)
{

    if ( value === null || value === undefined)
    {

        return "";
    }

    return String(value)

        .replace(/&/g, "&amp;")
        .replace( /</g,"&lt;")
        .replace( />/g,"&gt;")
        .replace( /"/g,"&quot;" )
        .replace(/'/g, "&#039;");

}
