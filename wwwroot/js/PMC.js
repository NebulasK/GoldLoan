$(document).ready(function () {

    const today = new Date();

    // Today
    const toDate = new Date(today);

    // Yesterday
    const fromDate = new Date(today);
    fromDate.setDate(fromDate.getDate() - 1);

    // Format yyyy-MM-dd
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Bind dates
    $("#dateFrom").val(formatDate(fromDate));
    $("#dateTo").val(formatDate(toDate));


    BindClientDropdown();
    LoadSiteAsClientwise();
    LoadPMCEngineerList();
    ShowTable();
    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }
});

// ==========================================
// CLIENT DROPDOWN CHANGE
// ==========================================
$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
    ShowTable();
});

$("#ddlEngineer").change(function () {
    ShowTable();
});

// Show Button
$("#showBtn").click(function () {
    ShowTable();
});

// New Button
$("#newBtn").click(function () {
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/PMC/PMCAddEdit?t=" + new Date().getTime();
});

// Edit Button
function Update(TranNo) {
    sessionStorage.setItem("EditUserCode", TranNo);
    window.location.href = "/PMC/PMCAddEdit?id=" + TranNo;
}

// ============================================================
// BIND CLIENT DROPDOWN
// ============================================================

function BindClientDropdown() {

    var ddl = $("#clientDropdown");

    ddl.empty();

    ddl.append($("<option>", {
        value: "0",
        text: "All"
    }));

    $.each(clientList, function (i, item) {

        ddl.append($("<option>", {
            value: item.clientCode,
            text: item.clientName
        }));

    });
    LoadSiteAsClientwise();
    LoadPMCEngineerList();
}

function LoadSiteAsClientwise() {

    $.ajax({
        url: "/PMC/LoadSiteComboAsClient",
        type: "GET",
        data: {
            Client_site: $("#clientDropdown").val()
        },
        success: function (response) {
            var ddl = $("#ddlSites");
            ddl.empty();
            ddl.append($("<option>", {
                value: "0",
                text: "All"
            }));
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.srno,
                        text: item.sitename
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load Site.");
        }
    });
}

function LoadPMCEngineerList() {

    $.ajax({
        url: "/PMC/LoadPMCEngineerList",
        type: "GET",
        success: function (response) {
            var ddl = $("#ddlEngineer");
            ddl.empty();
            ddl.append($("<option>", {
                value: "0",
                text: "All"
            }));
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.code,
                        text: item.firstname
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load Engineer.");
        }
    });
}

function validateDateRange() {

    const startDateText = $("#dateFrom").val().trim();
    const endDateText = $("#dateTo").val().trim();

    // 1. Required validation
    if (startDateText === "") {
        alert("Start Date is required.");
        return false;
    }

    if (endDateText === "") {
        alert("End Date is required.");
        return false;
    }

    // 2. Exact format yyyy-MM-dd
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

    if (!dateRegex.test(startDateText)) {
        alert("Invalid Start Date. Format must be yyyy-MM-dd.");
        return false;
    }

    if (!dateRegex.test(endDateText)) {
        alert("Invalid End Date. Format must be yyyy-MM-dd.");
        return false;
    }

    // 3. Convert dates
    const startDate = new Date(startDateText + "T00:00:00");
    const endDate = new Date(endDateText + "T00:00:00");

    // 4. Check valid calendar date
    if (isNaN(startDate.getTime())) {
        alert("Invalid Start Date.");
        return false;
    }

    if (isNaN(endDate.getTime())) {
        alert("Invalid End Date.");
        return false;
    }

    // 5. StartDate cannot be greater than EndDate
    if (startDate > endDate) {
        alert("Start Date cannot be greater than End Date.");
        return false;
    }

    // 6. Same date validation
    if (startDate.getTime() === endDate.getTime()) {
        alert("Start Date and End Date cannot be the same.");
        return false;
    }

    // 7. Today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 8. StartDate cannot be future
    if (startDate > today) {
        alert("Start Date cannot be in the future.");
        return false;
    }

    // 9. EndDate cannot be future
    if (endDate > today) {
        alert("End Date cannot be in the future.");
        return false;
    }

    // 10. Maximum range = 31 days
    const differenceInDays =
        (endDate - startDate) / (1000 * 60 * 60 * 24);

    if (differenceInDays > 31) {
        alert("Date range cannot exceed 31 days.");
        return false;
    }

    // 11. StartDate cannot be older than 365 days
    const startAgeInDays =
        (today - startDate) / (1000 * 60 * 60 * 24);

    if (startAgeInDays > 365) {
        alert("Start Date cannot be older than 365 days.");
        return false;
    }

    // 12. EndDate cannot be older than 365 days
    const endAgeInDays =
        (today - endDate) / (1000 * 60 * 60 * 24);

    if (endAgeInDays > 365) {
        alert("End Date cannot be older than 365 days.");
        return false;
    }

    return true;
}


function ShowTable() {
    ClientSite = $('#clientDropdown').val();
    UserCode = $('#ddlEngineer').val();

    validateDateRange();

    // Convert dd/mm/yyyy → yyyy-mm-dd
    StartDate = $("#dateFrom").val();
    EndDate = $("#dateTo").val();


    if ($('#ddlSites').val() == -1) {
        alert("Please select Site.");
        return false;
    }

    let table = $('#LoadReportData').DataTable();
    $.ajax({
        url: '/PMC/LoadPMgetPMCListCEngineerList?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            ClientSite: ClientSite,
            UserCode: UserCode,
            StartDate: StartDate,
            EndDate: EndDate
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

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }
            let rows = response.map(item => [
                '<button class="btn btn-sm btn-primary" onclick="Update(' + item.tranno + ')"><b>View</b></button>',
                item.tranno,
                item.clientsite,
                item.strvisitdate,
                item.engineername,
                item.contactno,
                item.customername,
                item.employeecontactno,
                item.sitename,
                item.branchcode,
                item.city,
                item.state,
                item.servicetype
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

        if (            trimmed.startsWith("=") ||            trimmed.startsWith("+") ||            trimmed.startsWith("-") ||            trimmed.startsWith("@")        ) {
            return "'" + str;
        }

        return str;
    }

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`        <span class="spinner-border spinner-border-sm me-1"></span>        Downloading...    `);

    setTimeout(() => {

        const excelData = tableData.map(item => {

            // ==========================================
            // RETURN EXCEL DATA
            // ==========================================

            return {
                "Sr. No.": sanitizeExcelValue(item.tranno),
                "Client Name": sanitizeExcelValue(item.clientsite),
                "Visit Date": sanitizeExcelValue(item.strvisitdate),
                "Visit Engineer": sanitizeExcelValue(item.engineername),
                "Visit Engineer Contact No": sanitizeExcelValue(item.contactno),
                "Branch Manager": sanitizeExcelValue(item.customername),
                "Branch Manager Contact No": sanitizeExcelValue(item.employeecontactno),
                "Site Name": sanitizeExcelValue(item.sitename),
                "Branch ID": sanitizeExcelValue(item.branchcode),
                "City": sanitizeExcelValue(item.city),
                "State": sanitizeExcelValue(item.state),
                "Visit Type": sanitizeExcelValue(item.servicetype)
            };
        });
        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {
            if (cell.startsWith('!')) {
                return;
            }
            worksheet[cell].t = 's';
        });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(            workbook,            worksheet,            "PMC"        );
        XLSX.writeFile(            workbook,            `PMC_${new Date().toISOString().split('T')[0]}.xlsx`        );
        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});
