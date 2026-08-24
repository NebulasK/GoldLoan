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

$("#siteAddBtn").click(function () {
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/Site/SiteAdd?t=" + new Date().getTime();
});

//Portal Status Dropdown Change Event
document.getElementById("portalStatus").addEventListener("change", function () {
    getPortalValue();
    loadTable();
});

function getPortalValue() {
    let selectedPortalValue = document.getElementById("portalStatus").value;
    if (selectedPortalValue === "All")
    {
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
    window.location.href = "/Site/SiteAdd?id=" + srNo;
}

function loadTable() {
    getPortalValue(); 
    let table = $('#ListSiteTable').DataTable();
    $.ajax({
        url: '/Site/GetListSiteData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            clientName: $("#clientDropdown").val(),
            status: $("#portalStatus").val(),
            multisingle: MultiSingle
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
                '<button class="btn btn-sm btn-primary" onclick="Update(' + item.srNo + ')"><b>Edit</b></button>',
                item.srNo,
                item.clientName,
                item.underMaintainance,
                item.siteName,
                item.branch_Code,
                item.address,
                item.twoWayNumber,
                item.state,
                item.zone,
                item.city,
                item.twoWayNumber2,
                item.contactName,
                item.contactNumber,
                item.dvR_Model,
                item.dvR_IP,
                item.dvR_Pass,
                item.panel_ID,
                item.emailID,
                item.pincode,
                item.panelType,
                item.panelPort,
                item.panelModel,
                item.siteID,
                item.craCompany,
                item.hkCompany,
                item.atM1ID,
                item.atM2ID,
                item.routerName,
                item.routerSrNo,
                item.dvrSrNo,
                item.routerConnNo,
                item.simName,
                item.simiccidNo,
                item.customer_LiveDate,
                item.remark,
                item.siteID2,
                item.accountNumber,
                item.latitude,
                item.longitude,
                item.phase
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
            "SrNo": String(item.srNo ?? ""),
            "Client": String(item.clientName ?? ""),
            "Status": String(item.underMaintainance ?? ""),
            "Site Name": String(item.siteName ?? ""),
            "Branch Code": String(item.branch_Code ?? ""),
            "Address": String(item.address ?? ""),
            "Branch Two Way Number": String(item.twoWayNumber ?? ""),
            "State": String(item.state ?? ""),
            "Zone": String(item.zone ?? ""),
            "City": String(item.city ?? ""),
            "ATM Two Way Number": String(item.twoWayNumber2 ?? ""),
            "Contact Person": String(item.contactName ?? ""),
            "Contact No": String(item.contactNumber ?? ""),
            "DVR Model": String(item.dvR_Model ?? ""),
            "DVR IP": String(item.dvR_IP ?? ""),
            "DVR Password": String(item.dvR_Pass ?? ""),
            "Panel ID": String(item.panel_ID ?? ""),
            "Email": String(item.emailID ?? ""),
            "PinCode": String(item.pincode ?? ""),
            "Panel Type": String(item.panelType ?? ""),
            "Panel Port": String(item.panelPort ?? ""),
            "Panel Model": String(item.panelModel ?? ""),
            "Site ID": String(item.siteID ?? ""),
            "CRA Company": String(item.craCompany ?? ""),
            "HK Company": String(item.hkCompany ?? ""),
            "ATM 1 ID": String(item.atM1ID ?? ""),
            "ATM 2 ID": String(item.atM2ID ?? ""),
            "Router Name": String(item.routerName ?? ""),
            "Router Serial Number": String(item.routerSrNo ?? ""),
            "DVR Serial Number": String(item.dvrSrNo ?? ""),
            "Router Connection Number": String(item.routerConnNo ?? ""),
            "Router SIM Name": String(item.simName ?? ""),
            "Router SIM ICCID Number": String(item.simiccidNo ?? ""),
            "Customer Live Date": String(item.customer_LiveDate ?? ""),
            "Remark": String(item.remark ?? ""),
            "Site ID2": String(item.siteID2 ?? ""),
            "Account Number": String(item.accountNumber ?? ""),
            "Latitude": String(item.latitude ?? ""),
            "Longitude": String(item.longitude ?? ""),
            "Phase": String(item.phase ?? "")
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
            "List Site Data"
        );

        XLSX.writeFile(
            workbook,
            `ListSiteData_${new Date().toISOString().split('T')[0]}.xlsx`
        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});
