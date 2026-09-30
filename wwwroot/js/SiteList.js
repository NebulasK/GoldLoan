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
// Generate Excel
$("#excelBtn").click(function () {

    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }

    const btn = $(this);

    // Save original HTML
    const originalHtml = btn.html();

    // Excel Formula Injection Protection
    function sanitizeExcelValue(value) {

        if (value === null || value === undefined) {
            return "";
        }

        const str = String(value);
        const trimmed = str.trimStart();

        if (trimmed.startsWith("=") || trimmed.startsWith("+") || trimmed.startsWith("-") || trimmed.startsWith("@")) {
            return "'" + str;
        }

        return str;
    }

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`        <span class="spinner-border spinner-border-sm me-1"></span>        Downloading...    `);

    setTimeout(() => {

        const excelData = tableData.map(item => ({
            "SrNo": sanitizeExcelValue(item.srNo),
            "Client": sanitizeExcelValue(item.clientName),
            "Status": sanitizeExcelValue(item.underMaintainance),
            "Site Name": sanitizeExcelValue(item.siteName),
            "Branch Code": sanitizeExcelValue(item.branch_Code),
            "Address": sanitizeExcelValue(item.address),
            "Branch Two Way Number": sanitizeExcelValue(item.twoWayNumber),
            "State": sanitizeExcelValue(item.state),
            "Zone": sanitizeExcelValue(item.zone),
            "City": sanitizeExcelValue(item.city),
            "ATM Two Way Number": sanitizeExcelValue(item.twoWayNumber2),
            "Contact Person": sanitizeExcelValue(item.contactName),
            "Contact No": sanitizeExcelValue(item.contactNumber),
            "DVR Model": sanitizeExcelValue(item.dvR_Model),
            "DVR IP": sanitizeExcelValue(item.dvR_IP),
            "DVR Password": sanitizeExcelValue(item.dvR_Pass),
            "Panel ID": sanitizeExcelValue(item.panel_ID),
            "Email": sanitizeExcelValue(item.emailID),
            "PinCode": sanitizeExcelValue(item.pincode),
            "Panel Type": sanitizeExcelValue(item.panelType),
            "Panel Port": sanitizeExcelValue(item.panelPort),
            "Panel Model": sanitizeExcelValue(item.panelModel),
            "Site ID": sanitizeExcelValue(item.siteID),
            "CRA Company": sanitizeExcelValue(item.craCompany),
            "HK Company": sanitizeExcelValue(item.hkCompany),
            "ATM 1 ID": sanitizeExcelValue(item.atM1ID),
            "ATM 2 ID": sanitizeExcelValue(item.atM2ID),
            "Router Name": sanitizeExcelValue(item.routerName),
            "Router Serial Number": sanitizeExcelValue(item.routerSrNo),
            "DVR Serial Number": sanitizeExcelValue(item.dvrSrNo),
            "Router Connection Number": sanitizeExcelValue(item.routerConnNo),
            "Router SIM Name": sanitizeExcelValue(item.simName),
            "Router SIM ICCID Number": sanitizeExcelValue(item.simiccidNo),
            "Customer Live Date": sanitizeExcelValue(item.customer_LiveDate),
            "Remark": sanitizeExcelValue(item.remark),
            "Site ID2": sanitizeExcelValue(item.siteID2),
            "Account Number": sanitizeExcelValue(item.accountNumber),
            "Latitude": sanitizeExcelValue(item.latitude),
            "Longitude": sanitizeExcelValue(item.longitude),
            "Phase": sanitizeExcelValue(item.phase)
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith('!')) {
                return;
            }
            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "List Site Data");

        XLSX.writeFile(workbook, `ListSiteData_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});