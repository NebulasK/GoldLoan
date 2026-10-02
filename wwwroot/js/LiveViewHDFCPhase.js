
let ClientName = null;
let branchData = [];
let LIVECAM = null;
let liveTimerInterval = null;
let imageRefreshInterval = null;
let selectedCamera = null;
let selectedCameraGroup = null;
let liveViewStarted = false;
const LIVE_DURATION_MINUTES = 1;

$(document).ready(function ()
{
    InitializePage();
});

function InitializePage()
{
    const clientDropdown = $("#clientDropdown");
    if (clientDropdown.length === 0)
    {
        console.error("#clientDropdown not found.");
        return;
    }

    const selectedClient =sessionStorage.getItem("selectedClient");
    if (selectedClient)
    {
        clientDropdown.val(selectedClient).trigger("change.select2");
    }
    LoadDropdownData();
}

$(document).on("change", "#clientDropdown", function ()
{
        const value = $(this).val();
        sessionStorage.setItem( "selectedClient",value || "");
        ClearCameraArea();
        LoadDropdownData();
    }
);

$(document).on("change", "#branchCodeDropDown", function ()
{
        const srno =$(this).val();
        if (!srno)
        {
            ClearCameraArea();
            return;
        }
        SyncDropdowns(srno);
        LoadDVRData(srno);
    }
);

$(document).on("change", "#siteDropDown", function ()
{

        const srno = $(this).val();
        if (!srno)
        {
            ClearCameraArea();
            return;
        }
        SyncDropdowns(srno);
        LoadDVRData(srno);
    }
);

$(document).on("change", "#panelIDDropDown", function ()
{
        const srno =$(this).val();
        if (!srno)
        {
            ClearCameraArea();
            return;
        }
        SyncDropdowns(srno);
        LoadDVRData(srno);
    }
);

$(document).on("change","#DVRIDDropDown",function ()
    {
        const dvrValue = $(this).val();
            if (!dvrValue)
        {

            ClearCameraArea();
            return;
        }
        LoadSiteInfo();
    }
);

$(document).on("click", ".camera-group-btn", function ()
{
        const group =$(this).attr( "data-group");
        SelectCameraGroup(group);
    }
);

$(document).on("click", "#showBtn", function ()
{
      StartLiveView();
}
);

$(document).on("click","#clearBtn",
        function ()
    {
        ClearLiveView();
    }
);

$(document).on("click", ".camera-card", function (e)
{
    if ($(e.target).closest(".camera-action-btn").length)
    {
            return;
    }

  const camNo =$(this).attr("data-camera"); SelectCamera(camNo);
});

function LoadDropdownData()
{

    const clientSite = $("#clientDropdown").val();
    if (!clientSite)
    {
        console.log("Client not selected.");
        return;
    }

    $.ajax({

        url: "/LiveView/GetBranchList",
        type: "GET",
        data:
        {
            clientSite:clientSite
        },

        dataType:"json",
        success: function (response)
        {
                console.log("GetBranchList:", response);
            if (response && response.data && Array.isArray(response.data))
            {
                    response = response.data;
            }

            if (!Array.isArray(response))
            {
                    console.error("Invalid branch response.");
                    return;
            }
                branchData =response;
                const branchDDL =$("#branchCodeDropDown");
                const siteDDL =$("#siteDropDown");
                const panelDDL =$("#panelIDDropDown");
                const dvrDDL =$("#DVRIDDropDown");

                branchDDL.empty();
                siteDDL.empty();
                panelDDL.empty();
                dvrDDL.empty();

                branchDDL.append(new Option("Select", ""));
                siteDDL.append(new Option("Select",""));
                panelDDL.append(new Option("Select",""));
                dvrDDL.append( new Option("Select",""));

                $.each(response, function (i, item)
                {
                    if (!item)
                    {
                         return;
                    }

                        const srno = item.srno ??
                            item.SrNo ??
                            item.SRNo ?? "";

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

                        if (!srno)
                    {
                            return;
                     }

                        branchDDL.append(new Option(branchCode,srno));
                        siteDDL.append(new Option(siteName, srno));
                        panelDDL.append( new Option(panelId, srno));
                    }
                );

                branchDDL.val("") .trigger("change.select2");
                siteDDL .val("").trigger("change.select2");
                panelDDL.val("") .trigger("change.select2");
                dvrDDL .val("").trigger( "change.select2");

                ClearCameraArea();
            },


        error: function (xhr,status, error)
        {
             console.error( "GetBranchList Error:", xhr.status,status, error);
             alert("Unable to list Data.");
         }
    });
}

/* =========================================================
   SYNCHRONIZE DROPDOWNS
   ========================================================= */

function SyncDropdowns(srno)
{
    $("#branchCodeDropDown").val(srno) .trigger("change.select2");
    $("#siteDropDown").val(srno) .trigger( "change.select2");
    $("#panelIDDropDown") .val(srno).trigger( "change.select2");
}

function LoadDVRData(SrNo)
{

    if (!SrNo)
    {
        return;
    }

    const ddl =$("#DVRIDDropDown");
    StopLiveIntervals();
    liveViewStarted =false;
    LIVECAM = null;
    selectedCamera = null;
    selectedCameraGroup = null;

    $("#cameraContainer") .first().empty();
    $("#liveStatusContainer") .empty();
    ddl.empty();
    ddl.append(new Option( "Loading DVR...", ""));

    $.ajax({

            url: "/LiveView/GetDVRList",
            type:"GET",
            data:
            {
                SrNo:SrNo
            },
          dataType: "json",
          success: function (response)
        {
            console.log( "GetDVRList:",response);
            ddl.empty();
              if (response && response.data && Array.isArray(response.data))
              {
                    response =response.data;
              }
              if (!response || !Array.isArray(response) || response.length === 0)
              {
                    ddl.append(new Option("No DVR Available",""));
                    return;
              }

              $.each(response,function (i, item)
                  {
                        if (!item)
                  {
                      return;
                  }
                       const value =item.dvripportcam ??
                            item.DVRIPPORTCAM ??
                            item.dvrIpPortCam ??
                            "";

                        const text = item.dvrname ??
                            item.DVRName ??
                            item.dvrName ??
                            value;

                         if (!value)
                        {
                            return;
                        }

                  ddl.append($("<option>",
                      {
                                value:value,
                                text: text
                      }));
              });

                const firstDvr =ddl.find("option").not('[value=""]').first() .val();
               if (firstDvr)
              {
                    ddl.val(firstDvr);
                    ddl.trigger( "change");
               }
           },


        error: function (xhr, status, error)
        {

                console.error("GetDVRList Error:", xhr.status, status,error);
                ddl.empty();
                ddl.append( new Option( "Unable to load DVR",  ""));
                alert( "Unable to load DVR list.");
        }
    });
}

function LoadSiteInfo() {

    const dvrValue = $("#DVRIDDropDown").val();
    if (!dvrValue) {
        return;
    }

    const split = dvrValue.split("_");
    const DVRIP =split[0];
    const DVRPORT =split[1];
    if (!DVRIP || !DVRPORT)
    {

        console.error("Invalid DVR value:",dvrValue );
        return;
    }

    StopLiveIntervals();
    liveViewStarted =false;
    selectedCamera =null;
    selectedCameraGroup = null;

    $("#cameraContainer") .first().empty();
    $("#liveStatusContainer").empty();
    $("#pageLoader")
        .css(
            "display",
            "flex"
        );


    $.ajax({

        url: "/LiveView/GetSiteInfo",
        type:"GET",

        data:
        {
            DVRIP: DVRIP,
            DVRPORT:DVRPORT
        },

        dataType: "json",


        success:function (response)
            {

                console.log( "GetSiteInfo:", response );
                if (
                    !response ||
                    !Array.isArray(
                        response
                    ) ||
                    response.length === 0
                ) {

                    LIVECAM = null;
                    RenderCameraGroupButtons([]);
                    $("#pageLoader").hide();
                    alert( "Site information not found.");
                    return;
                }


                const SiteData = response[0];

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


                /*
                    Live camera list.
                */
                LIVECAM =
                    SiteData.livecam ??
                    SiteData.LiveCam ??
                    SiteData.live_cameras ??
                    "";


                /*
                    Status.
                */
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

                RenderCameraGroupButtons(
                    LIVECAM
                );


                $("#pageLoader")
                    .hide();
            },


        error:
            function (
                xhr,
                status,
                error
            ) {

                console.error(
                    "GetSiteInfo Error:",
                    xhr.status,
                    status,
                    error
                );


                $("#pageLoader")
                    .hide();


                alert(
                    "Unable to load site information."
                );
            }
    });
}


function GetAvailableCameras() {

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


    cameras =[...new Set(cameras)];


    /*
        Only cameras 1-16.
    */
    cameras =
        cameras.filter(
            function (camNo) {

                const number =
                    parseInt(
                        camNo,
                        10
                    );


                return (
                    !isNaN(number) &&
                    number >= 1 &&
                    number <= 16
                );
            }
        );


    return cameras;
}

function GetGroupCameras(group) {

    const cameras =GetAvailableCameras();

    return cameras.filter(
        function (camNo) {

            const number =
                parseInt(
                    camNo,
                    10
                );


            if (
                group === "1-4"
            ) {

                return (
                    number >= 1 &&
                    number <= 4
                );
            }


            if (
                group === "5-8"
            ) {

                return (
                    number >= 5 &&
                    number <= 8
                );
            }


            if (
                group === "9-12"
            ) {

                return (
                    number >= 9 &&
                    number <= 12
                );
            }


            if (
                group === "13-16"
            ) {

                return (
                    number >= 13 &&
                    number <= 16
                );
            }


            return false;
        }
    );
}

function RenderCameraGroupButtons(liveCameraList)
{

    const container =$("#cameraContainer").first();

    if (!container.length)
    {

        console.error( "#cameraContainer not found.");

        return;
    }

    container.empty();
    selectedCamera = null;
    selectedCameraGroup = null;

    const cameras =GetAvailableCameras();


    if (
        !cameras ||
        cameras.length === 0
    ) {

        container.html(`

            <div class="no-camera-message">

                <i class="ti ti-camera-off"></i>

                No camera available.

            </div>

        `);

        return;
    }

    const groups =
    {
        "1-4":
            GetGroupCameras("1-4"),

        "5-8":
            GetGroupCameras("5-8"),

        "9-12":
            GetGroupCameras("9-12"),

        "13-16":
            GetGroupCameras("13-16")
    };


    let html = ` <div class="camera-group-container">
    <div class="camera-group-row"> `;


    Object.keys(groups).forEach(
        function (group) {
            if (
                groups[group].length === 0
            ) {

                return;
            }


            html += `

                <button
                    type="button"
                    class="camera-group-btn"
                    data-group="${group}">

                    <i class="ti ti-camera"></i>

                    Cam ${group}

                </button>

            `;
        }
    );


    html += `

            </div>

        </div>

    `;

    html += `

        <div
            id="cameraGrid"
            class="camera-grid">
        </div>

    `;


    container.html(
        html
    );
}


function SelectCameraGroup(group) {

    if (!group) {
        return;
    }


    const cameras =
        GetGroupCameras(group);


    if (
        !cameras ||
        cameras.length === 0
    ) {

        alert(
            "No camera available in this group."
        );

        return;
    }

    selectedCameraGroup = group;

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


    console.log( "Selected Camera Group:", group,cameras);
}

async function StartLiveView() {

    const dvrValue = $("#DVRIDDropDown").val();

    if (!dvrValue) {

        alert(
            "Please select DVR."
        );

        return;
    }

    if (!selectedCameraGroup) {

        alert(
            "Please select Camera Group first."
        );

        return;
    }

    const cameras = GetGroupCameras(selectedCameraGroup);


    if (
        !cameras ||
        cameras.length === 0
    ) {

        alert( "No camera available in selected group." );
        return;
    }

    StopLiveIntervals();
    liveViewStarted = false;

    $("#pageLoader")
        .css(
            "display",
            "flex"
        );


    try {
        await CreateNebFile();
        RenderSelectedCameras(
            cameras
        );

        liveViewStarted = true;

        StartImageRefresh();
        StartLiveTimer(LIVE_DURATION_MINUTES );


        console.log(
            "Live View started.",
            selectedCameraGroup,
            cameras
        );

    }
    catch (error) {

        console.error( "StartLiveView Error:",
            error
        );


        liveViewStarted =false;


        alert( "Unable to start Live View.");

    }
    finally
    {
        $("#pageLoader") .hide();
    }
}


/* =========================================================
   CREATE NEB FILE
   ========================================================= */

function CreateNebFile()
{

    return new Promise(
        function (resolve, reject)
        {

            const dvrValue = $("#DVRIDDropDown").val();


            if (!dvrValue)
            {

                reject( "DVR not selected.");
                return;
            }

            const split = dvrValue.split("_");
            const DVRIP =split[0];
            const DVRPORT =split[1];


            if (!DVRIP || !DVRPORT)
            {

                reject( "Invalid DVR value.");

                return;
            }


            $.ajax({

                url:"/LiveViewHDFCPhase/CreateNebFileHDFCPhase",
                type: "GET",

                data:
                {
                    DVR_IPPORT: DVRIP +"_" + DVRPORT
                },


                success: function (response)
                {

                        console.log( "NEB Response:",response);
                        resolve(response);
                  },


                error:
                    function (
                        xhr,
                        status,
                        error
                    ) {

                        console.error(
                            "CreateNebFile Error:",
                            xhr.status,
                            status,
                            error
                        );


                        reject(
                            error ||
                            "Create NEB file failed."
                        );
                    }
            });
        }
    );
}


function RenderSelectedCameras(
    cameras
) {

    const grid =
        $("#cameraGrid");


    if (!grid.length) {

        console.error(
            "#cameraGrid not found."
        );

        return;
    }

    grid.empty();


    selectedCamera =
        null;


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


    $.each(
        cameras,
        function (
            index,
            camNo
        ) {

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

    if (
        cameras.length > 0
    ) {

        selectedCamera =
            String(
                cameras[0]
            );


        $(
            '.camera-card[data-camera="' +
            cameras[0] +
            '"]'
        )
            .addClass(
                "selected-camera"
            );
    }
}

function SelectCamera(camNo) {

    if (
        camNo === undefined ||
        camNo === null
    ) {

        return;
    }


    selectedCamera =String(camNo);

    $(".camera-card").removeClass( "selected-camera" );


    $(
        '.camera-card[data-camera="' + camNo + '"]'
    ) .addClass("selected-camera" );

    if (liveViewStarted)
    {
        RefreshSingleCamera( camNo);
    }
}

function RefreshSingleCamera(camNo)
{

    if (!liveViewStarted)
    {
        return;
    }


    const dvrValue = $("#DVRIDDropDown").val();


    if (!dvrValue) {
        return;
    }


    const split =dvrValue.split("_");
    const DVRIP = split[0];
    const DVRPORT =split[1];

    if (!DVRIP || !DVRPORT)
    {
        return;
    }


    const image =$("#cameraImage" + camNo);

    if (!image.length) {
        return;
    }


    const imageUrl ="/LiveViewHDFCPhase/GetImage?" +
        "DVRIP=" + encodeURIComponent( DVRIP) +
        "&DVRPORT=" +encodeURIComponent( DVRPORT) +
        "&CAMNO=" +encodeURIComponent(camNo) + "&t=" +Date.now();
    image.attr( "src", imageUrl);
}

function StartImageRefresh() {
    if (
        imageRefreshInterval !== null
    ) {

        clearInterval(imageRefreshInterval);

        imageRefreshInterval =null;
    }


    if (!liveViewStarted) {
        return;
    }


    const dvrValue = $("#DVRIDDropDown").val();

    if (!dvrValue)
    {
        return;
    }


    if (!LIVECAM)
    {
        return;
    }

    function RefreshImages()
    {

        if (!liveViewStarted) {
            return;
        }

        const cards =$("#cameraGrid .camera-card");

        if (!cards.length) {
            return;
        }


        cards.each( function (){

                const camNo =$(this).attr("data-camera");
                if (camNo !== undefined)
                {

                    RefreshSingleCamera(camNo);
                }
            }
        );
    }

    RefreshImages();
    imageRefreshInterval =setInterval( RefreshImages,1000);
}

function StartLiveTimer(minutes)
{

    if (liveTimerInterval !== null)
    {

        clearInterval( liveTimerInterval);
        liveTimerInterval =null;
    }

    let remainingSeconds =parseInt( minutes,10 ) * 60;
    if (isNaN( remainingSeconds) || remainingSeconds <= 0)
    {
        remainingSeconds = 60;
    }

    const timerContainer =$("#liveStatusContainer");

    if (!timerContainer.length)
    {
        console.error( "#liveStatusContainer not found.");
        return;
    }

    timerContainer.html(`<div class="live-status-card"> <span class="live-status-running">

                <i class="ti ti-player-play-filled"></i>
                <span>
                    Live View will stop after
                </span>

                <span id="liveTimer"> 00:01:00 </span>
            </span>
        </div>`);

    function UpdateTimer()
    {

        const timerElement = document.getElementById( "liveTimer");

        if (!timerElement)
        {
            return;
        }

        const hours = Math.floor(remainingSeconds /3600);
        const mins = Math.floor((remainingSeconds % 3600) / 60);

        const seconds = remainingSeconds % 60;
        timerElement.textContent =String(hours).padStart( 2,"0") + ":" + String(mins).padStart(2, "0" ) + ":" + String(seconds) .padStart(2,"0");}

        UpdateTimer();

        liveTimerInterval =setInterval(function ()
        {
                remainingSeconds--;
                if (remainingSeconds <= 0)
                {

                    remainingSeconds = 0;
                    UpdateTimer();
                    clearInterval(liveTimerInterval );
                    liveTimerInterval =null;

                    if (imageRefreshInterval !==  null)
                    {
                        clearInterval(imageRefreshInterval);
                        imageRefreshInterval = null;
                    }

                    liveViewStarted = false;

                    timerContainer.html(` <div class="live-status-card"> <span class="live-status-stopped">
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

function TimeDuration(liveDuration)
{

    StartLiveTimer(liveDuration);
}

function ToggleCamera(button)
{

    if (!button)
    {
        return;
    }

    const card = button.closest(".camera-card");
    const grid =document.getElementById( "cameraGrid");

    if (!card || !grid)
    {

        return;
    }


    const cards =grid.querySelectorAll(".camera-card");
    const icon =button.querySelector( "i");
    if (card.classList.contains("camera-expanded"))
    {

        cards.forEach(function (c)
            {
                c.style.display ="block";
            });

        card.classList.remove("camera-expanded");

        if (icon)
        {
            icon.className = "ti ti-maximize";
        }

        button.title ="Expand";
        return;
    }

    cards.forEach(function (c)
   {
            if (c !== card)
            {

                c.style.display ="none";
            }
        }
    );
    card.classList.add("camera-expanded");

    if (icon)
    {
        icon.className ="ti ti-minimize";
    }

    button.title ="Restore";
}

function DownloadSnapshot(camNo)
{
    const image =document.getElementById("cameraImage" + camNo);
    if (!image)
    {
        return;
    }

    if (!image.src || image.src === window.location.href)
    {
        alert( "Camera image is not available.");
        return;
    }
    const dvrValue =$("#DVRIDDropDown").val();
    if (!dvrValue)
    {
        return;
    }
    const split = dvrValue.split("_");
    const DVRIP =split[0];
    const DVRPORT =split[1];
    const link = document.createElement( "a");
    link.href = image.src;
    link.download =DVRIP + "_" + DVRPORT + "_Camera" + camNo + ".jpg";
    document.body.appendChild( link );
    link.click();
    document.body.removeChild(link);
}

function StopLiveIntervals()
{

    if (liveTimerInterval !== null )
    {

        clearInterval( liveTimerInterval);
        liveTimerInterval = null;
    }

    if (imageRefreshInterval !== null)
    {

        clearInterval(imageRefreshInterval);
        imageRefreshInterval =null;
    }
}


function ClearCameraArea()
{

    StopLiveIntervals();
    liveViewStarted =false;
    LIVECAM = null;
    selectedCamera = null;
    selectedCameraGroup = null;

    $("#cameraContainer") .first().empty();
    $("#liveStatusContainer") .empty();
    $("#lblSiteName") .text("-");
    $("#lblBranchCode") .text("-");
    $("#lblAddress").text("-");
    $("#lblCameraCount").text("-");
    $("#statusID").removeClass("status-active status-inactive" ).text("-");
}

function ClearLiveView()
{

    console.log("Clearing Live View.");

    StopLiveIntervals();

    liveViewStarted = false;
    LIVECAM =null;
    selectedCamera = null;
    selectedCameraGroup = null;

    $("#cameraContainer") .first() .empty();
    $("#lblSiteName").text("-");
    $("#lblBranchCode").text("-");
    $("#lblAddress").text("-");
    $("#lblCameraCount") .text("-");
    $("#statusID").removeClass("status-active status-inactive" ).text("-");


    $("#liveStatusContainer") .html(` <div class="live-status-card">

                <span class="live-status-stopped">
                    <i class="ti ti-player-pause"></i>
                    Live View Stopped By User
                </span>
            </div>
        `);
}