let table;
let ClientName;
let tableData = [];
let imageList = [];
let currentImageIndex = 0;
let pageGroupStart = 0;
const pageSize = 10;
let isAutoPlay = false;
let autoPlayInterval = null;
let selectedTabValue = null;
let MultiSingle = null;

$(document).ready(function () {
    let savedClient = sessionStorage.getItem("selectedClient");
    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }
    loadTable();
});

$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
    loadTable();
});

//Portal Status Dropdown Change Event
document.getElementById("portalStatus").addEventListener("change", function () {
    getPortalValue();
    loadTable();
});

function getPortalValue() {
    let selectedPortalValue = document.getElementById("portalStatus").value;
    if (selectedPortalValue === "All") {
        selectedPortalValue = "'Test,Qc,Live,Dismantle,Service,Low Priority'";
        MultiSingle = "Multi";
    } else {
        selectedPortalValue = `${selectedPortalValue}`;
        MultiSingle = "Single";
    }
    return selectedPortalValue;
}
function Update(srNo) {
    sessionStorage.setItem("EditUserCode", srNo);
    window.location.href = "/MoveSite/MoveSiteMove?id=" + srNo;
}

function loadTable() {
    getPortalValue();
    let table = $('#ListMoveSiteTable').DataTable();
    $.ajax({
        url: '/MoveSite/GetMoveListSiteData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            clientName: $("#clientDropdown").val(),
            status: $("#portalStatus").val()
        },
        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },

        beforeSend: function () {
            $("#pageLoader").css("display", "flex");

            table.clear().draw();
            table.search('').draw();
        },

        success: function (response) {
            tableData = response; // Save for Excel export
            //console.log(response);
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }
            let rows = response.map(item => [
                '<button class="btn btn-sm btn-primary" onclick="Update(' + item.srno + ')"><b>MOVE</b></button>',
                item.srno,
                item.sitename,
                item.branchcode,
                item.address,
                item.state,
                item.dvrip,
                item.zone,
                item.dvrport,
                item.dvrmodel,
                item.dvruser,
                item.dvrpass,
                item.contactname,
                item.contactnumber,
                item.latitude,
                item.longitude,
                item.panelid,
                item.noofcamera,
                item.activecameras,
                item.doorfacingcamera,
                item.stateid,
                item.selectedcameras,
                item.livecameras,
                item.atM1ID
            ]);

            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

$("#excelBtn").click(function () {

    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }

    const btn = $(this);

    // Save original HTML
    const originalHtml = btn.html();

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`
        <span class="spinner-border spinner-border-sm me-1"></span>
        Downloading...
    `);
    setTimeout(() => {

        const excelData = tableData.map(item => ({
            "SrNo": String(item.srno ?? ""),
            "Site Name": String(item.sitename ?? ""),
            "Branch Code": String(item.branchcode ?? ""),
            "Address": String(item.address ?? ""),
            "State": String(item.state ?? ""),
            "DVR IP / Panel": String(item.dvrip ?? ""),
            "Zone": String(item.zone ?? ""),
            "DVR Port": String(item.dvrport ?? ""),
            "DVR Model": String(item.dvrmodel ?? ""),
            "DVR User": String(item.dvruser ?? ""),
            "DVR Pass": String(item.dvrpass ?? ""),
            "Contact Name": String(item.contactname ?? ""),
            "Contact No": String(item.contactnumber ?? ""),
            "Latitude": String(item.latitude ?? ""),
            "Longitude": String(item.longitude ?? ""),
            "Panel ID": String(item.panelid ?? ""),
            "NoofCamera": String(item.noofcamera ?? ""),
            "Active Cameras": String(item.activecameras ?? ""),
            "Door_Facing_Camera": String(item.doorfacingcamera ?? ""),
            "State ID": String(item.stateid ?? ""),
            "Selected Cameras": String(item.selectedcameras ?? ""),
            "Live Cameras": String(item.livecameras ?? ""),
            "ATM ID": String(item.atM1ID ?? "")
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith('!'))
                return;

            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "List Move Site Data"
        );

        XLSX.writeFile(
            workbook,
            `ListMoveSiteData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});
