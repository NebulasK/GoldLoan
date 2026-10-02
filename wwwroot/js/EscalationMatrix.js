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
        $("#cmbClientMaster").val(savedClient);
    }
    LoadBranchAsClientwise($("#cmbClientMaster").val());
    LoadSiteComboAsClient($("#cmbClientMaster").val());
    LoadEscalationType();
});

// $("#cmbClientMaster, #cmbBranch, #ddlSites, #ddlType, #excelBtn, #showBtn").on("change click", function () {
//     if ($(this).attr("id") === "cmbClientMaster") {
//         sessionStorage.setItem("selectedClient", $(this).val());
//     }
//     LoadBranchAsClientwise($("#cmbClientMaster").val());
//     LoadSiteComboAsClient($("#cmbClientMaster").val());
//     loadTable();
// });

$("#cmbClientMaster").on("change", function () {

    sessionStorage.setItem("selectedClient", $(this).val());

    LoadBranchAsClientwise($(this).val());
    LoadSiteComboAsClient($(this).val());
});


// $("#cmbBranch").on("change", function () {
//     loadTable();
// });


// $("#ddlSites").on("change", function () {
//     loadTable();
// });


// $("#ddlType").on("change", function () {
//     loadTable();
// });


$("#showBtn").on("click", function () {
    loadTable();
});
function LoadBranchAsClientwise(cmb) {
    $.ajax({
        url: "/EscalationMatrix/LoadBranchAsClientwise",
        type: "GET",
        data: {
            Client_site: cmb,
        },
        success: function (response) {
            var ddl = $("#cmbBranch");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.srno,
                        text: item.branchcode
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load ATM.");
        }
    });
}

function LoadSiteComboAsClient(cmb) {
    $.ajax({
        url: "/EscalationMatrix/LoadSiteComboAsClient",
        type: "GET",
        data: {
            Client_site: cmb,
        },
        success: function (response) {
            var ddl = $("#ddlSites");
            ddl.empty();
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

function LoadEscalationType() {
    $.ajax({
        url: "/EscalationMatrix/LoadEscalationType",
        type: "GET",
        success: function (response) {
            var ddl = $("#ddlType");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.srno,
                        text: item.type
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load Type.");
        }
    });
}

$("#newBtn").click(function () {
    const params = new URLSearchParams({
        client: $("#cmbClientMaster").val(),
        atm: $("#cmbBranch").val(),
        site: $("#ddlSites").val(),
        sitename: $("#ddlSites").val(), // if this is an input
        type: $("#ddlType").val(),
        typename: $("#ddlType").val()  // if this is an input
    });
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/EscalationMatrix/EscalationMatrixEditDelete?" + params.toString();
});

function Update(srNo) {
    const params = new URLSearchParams({
        client: $("#cmbClientMaster").val(),
        atm: $("#cmbBranch").val(),
        site: $("#ddlSites").val(),
        sitename: $("#ddlSites").find(":selected").text(),
        type: $("#ddlType").val(),
        typename: $("#ddlType").find(":selected").text()
    });
    sessionStorage.setItem("EditUserCode", srNo);
    window.location.href = "/EscalationMatrix/EscalationMatrixEditDelete?id=" + params.toString();
}

function loadTable() {
    var clientName = $("#cmbClientMaster").val();
    var PanelSrNo = $("#ddlSites").val();
    var Type = $("#ddlType").val();
    let table = $('#ListEscalationTable').DataTable();
    $.ajax({
        url: '/EscalationMatrix/getEscalationList?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {
            clientName: clientName,
            PanelSrNo: PanelSrNo,
            Type: Type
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
                '<button class="btn btn-sm btn-primary" onclick="Update(' + item.escsrno + ')"><b>EDIT</b></button>' + " " + '<button class="btn btn-sm btn-primary" onclick="ConfirmDelete(' + item.escsrno + ')"><b>DELETE</b></button>',
                item.escsrno,
                item.escalationname,
                item.designation,
                item.mobile,
                item.landline,
                item.email,
                item.escemail,
                item.priority,
                item.duration,
                item.interval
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
    btn.html(`<span class="spinner-border spinner-border-sm me-1"></span> Downloading...`);

    setTimeout(() => {
        const excelData = tableData.map(item => ({
            "ID": sanitizeExcelValue(item.escsrno),
            "Name": sanitizeExcelValue(item.escalationname),
            "Designation": sanitizeExcelValue(item.designation),
            "Mobile": sanitizeExcelValue(item.mobile),
            "Landline": sanitizeExcelValue(item.landline),
            "Email": sanitizeExcelValue(item.email),
            "Escalation Email": sanitizeExcelValue(item.escemail),
            "Priority": sanitizeExcelValue(item.priority),
            "Duration": sanitizeExcelValue(item.duration),
            "Repeat Interval": sanitizeExcelValue(item.interval)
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
        XLSX.utils.book_append_sheet(workbook, worksheet, "Escalation Matrix Data");
        XLSX.writeFile(workbook, `ListEscalationMatrixData_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);
    }, 300);
});

function ConfirmDelete(SrNo) {
    if (confirm("Are you sure to delete?")) {
        $.ajax({
            url: "/EscalationMatrix/DeleteEscalation",
            type: "GET",
            data: {
                SrNo: SrNo
            },
            success: function (response) {
                if (response === 1 || response === "1") {
                    alert("Data deleted successfully.");
                    Loaddata();
                } else {
                    alert("Record not found or could not be deleted.");
                }
            },
            error: function (xhr, status, error) {
                alert("Unable to delete data.");
                console.log(error);
            }
        });
    }
}