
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
let atmSiteList = [];

function formatDateTimeLocal(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

$(document).ready(function () {

    let today = new Date().toISOString().split('T')[0];
    let savedClient = sessionStorage.getItem("selectedClient");
    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }
    $("#fromDate").val(today);
    $("#toDate").val(today);

    LoadSiteList();
    LoadATMList();
});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    LoadSiteList();
    LoadATMList();
});

$("#ATMDropDown").change(function () {
    var srno = $(this).val();
    $("#siteDropDown").val(srno).trigger("change.select2");
    LoadDVRList(srno);
});

$("#siteDropDown").change(function () {
    var srno = $(this).val();
    $("#ATMDropDown").val(srno).trigger("change.select2");
    LoadDVRList(srno);
});

$("#showBtn").click(function () {

    var fromDate = new Date($("#fromDate").val());
    var toDate = new Date($("#toDate").val());

    if (fromDate > toDate) {
        alert("From Date Time is bigger than To Date Time!");
        return;
    }

    LoadDVRCommunication();
});

function LoadATMList() {

    var clientSite = $("#clientDropdown").val();

    $.ajax({
        url: '/DVRCommunicationReport/GetATMList',
        type: 'GET',
        data: {
            clientSite: clientSite
        },
        success: function (response) {

            var ddl = $("#ATMDropDown");
            ddl.empty();

            $.each(response, function (i, item)
            {

                ddl.append($("<option>", {
                    value: item.srNo,
                    text: item.branch_Code
                }));

            });
            if (response.length > 0) {

                var srno = response[0].srNo;

                ddl.val(srno);

                $("#siteDropDown").val(srno);

                LoadDVRList(srno);
            }

        },
        error: function () {
            alert("Unable to load ATM list.");
        }
    });
}

function LoadSiteList() {

    var clientSite = $("#clientDropdown").val();

    $.ajax({
        url: '/DVRCommunicationReport/GetSiteNameList',
        type: 'GET',
        data: {
            clientSite: clientSite
        },
        success: function (response) {

            var ddl = $("#siteDropDown");
            ddl.empty();

            $.each(response, function (i, item) {

                ddl.append($("<option>", {
                    value: item.srNo,
                    text: item.siteName
                }));

            });

        },
        error: function () {
            alert("Unable to load Site list.");
        }
    });
}

function LoadDVRList(srNo) {

    $.ajax({
        url: '/DVRCommunicationReport/GetDVRList',
        type: 'GET',
        data: {
            SrNo: srNo
        },
        success: function (response) {
            var ddl = $("#DVRDropDown");
            ddl.empty();

            $.each(response, function (i, item) {

                ddl.append($("<option>", {
                    value: item.dvrip_port_PanelSrNo,
                    text: item.dvR_Name
                }));

            });
            ddl.trigger("change");
        },
        error: function () {
            alert("Unable to load DVR list.");
        }
    });
}


function LoadDVRCommunication() {

    let table = $('#DVRCommunicationTable').DataTable();

    let fromDate = $("#fromDate").val();
    let toDate = $("#toDate").val();

    if (fromDate || toDate) {
        fromDate = fromDate.replace("T", " ");
        toDate = toDate.replace("T", " ");
    }

    // Selected DVR value
    var dvrValue = $("#DVRDropDown").val();

    if (!dvrValue) {
        alert("Select DVR");
        return false;
    }

    var res = dvrValue.split("_");

    var data = {
        fromDate: fromDate,
        toDate: toDate,
        panelsrno: res[2],
        dvrip: res[0],
        dvrport: res[1]
    };

    //console.log(data);

    $.ajax({
        url: '/DVRCommunicationReport/GetDVRCommunicationData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: data,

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

            tableData = response;
            //console.log(response);

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [

                item.id,
                item.scanDateTime1,
                item.branch_Code,
                item.siteName,
                item.panelStatus,
                item.dvrStatus
            ]);

            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },

        error: function (xhr, status, error)
        {

            console.log(xhr.responseText);
            console.log(error);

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

    // Excel Formula Injection Protection
    function sanitizeExcelValue(value) {

        if (value === null || value === undefined) {
            return "";
        }

        const str = String(value);
        const trimmed = str.trimStart();

        if (            trimmed.startsWith("=") ||            trimmed.startsWith("+") ||            trimmed.startsWith("-") ||            trimmed.startsWith("@")        ) {
            return "'" + str;
        }

        return str;
    }

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`        <span class="spinner-border spinner-border-sm me-1"></span>        Downloading...    `);

    setTimeout(() => {

        const excelData = tableData.map(item => ({
            "ID": sanitizeExcelValue(item.id),
            "Scan Date": sanitizeExcelValue(item.scanDateTime1),
            "Branch Code": sanitizeExcelValue(item.branch_Code),
            "Site Name": sanitizeExcelValue(item.siteName),
            "Panel Status": sanitizeExcelValue(item.panelStatus),
            "DVR Status": sanitizeExcelValue(item.dvrStatus)
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith("!")) {
                return;
            }

            worksheet[cell].t = "s";
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(            workbook,            worksheet,            "DVR Communication Data"        );

        XLSX.writeFile(            workbook,            `DVRCommunicationData_${new Date().toISOString().split('T')[0]}.xlsx`        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});