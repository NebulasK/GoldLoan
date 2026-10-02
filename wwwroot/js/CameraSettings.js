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
});

// Client Change
$("#cmbClientMaster").on("change", function () {
    const client = $(this).val();
    sessionStorage.setItem("selectedClient", client);
    LoadBranchAsClientwise(client);
    LoadSiteComboAsClient(client);
});

// Branch Change
$("#cmbBranch").on("change", function () {
    const branch = $(this).val();
    // Branch change logic here
});

// Site Change
$("#ddlSites").on("change", function () {
    const site = $(this).val();
    LoadDVRComboAsSiteWise(site);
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
            LoadDVRComboAsSiteWise(response[0].srno);
        },
        error: function () {
            alert("Unable to load Site.");
        }
    });
}

function LoadDVRComboAsSiteWise(cmb) {
    $.ajax({
        url: "/CameraSettings/LoadDVRComboAsSiteWise",
        type: "GET",
        data: {
            PanelSrNo: cmb,
        },
        success: function (response) {
            var ddl = $("#cmbDVR");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.dvripportpanelsrno,
                        text: item.dvrname
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load DVR.");
        }
    });
}

$("#newBtn").click(function () {
    const params = new URLSearchParams({
        client: $("#cmbClientMaster").val(),
        atm: $("#cmbBranch").val(),
        site: $("#ddlSites").val(),
        sitename: $("#ddlSites").val()
    });
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/EscalationMatrix/EscalationMatrixEditDelete?" + params.toString();
});

$("#showBtn").click(function () {
    var res = ($("#cmbDVR").val()).split("_");
    var strdvrIP = res[0];
    var strDVRPORT = res[1];
    var strPanelSrNo = res[2];
    let table = $('#ListCameraSettingTable').DataTable();
    $.ajax({
        url: '/CameraSettings/GetCameraInfoForReport?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },
        data: {
            DVRIP: strdvrIP,
            Client_Site: $("#cmbClientMaster").val(),
            DVRPORT: strDVRPORT
        },
        beforeSend: function () {
            $("#pageLoader").css("display", "flex");

            table.clear().draw();
            table.search('').draw();
        },
        success: function (response) {
            tableData = response;
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }
            let rows = response.map(item => [
                item.channelno,
                item.lastrecordingdate,
                item.oldestrecordingdate,
                item.showreport,
                // Edit button 
                `<button type="button" class="btn btn-sm btn-primary edit-report-btn" data-id="${item.incrno}"> Edit </button>`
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
});

// ========================================
// EDIT BUTTON
// ======================================== 
$('#ListCameraSettingTable tbody').on('click', '.edit-report-btn', function () {
    var row = $(this).closest('tr');
    // Get IncrNo 
    var incrNo = $(this).data('id');
    // ShowIn Report column = 3 
    var showReportCell = row.find('td:eq(3)');
    // Get current value 
    var currentValue = showReportCell.text().trim();
    // Create dropdown 
    var dropdown = `<select class="form-control form-control-sm show-report-dropdown"> 
                        <option value="Yes" ${currentValue === "Yes" ? "selected" : ""}>Yes</option> 
                        <option value="No" ${currentValue === "No" ? "selected" : ""}>No</option> 
                    </select> `;
    // Change ShowIn Report to dropdown 
    showReportCell.html(dropdown);
    // Change Edit to Save
    $(this).removeClass('edit-report-btn btn-primary').addClass('save-report-btn btn-success').text('Save').attr('data-id', incrNo);
});

// ========================================
// SAVE BUTTON
// ========================================
// $('#ListCameraSettingTable tbody').on('click', '.save-report-btn', function () {
//     var button = $(this);
//     var row = button.closest('tr');
//     Get IncrNo
//     var incrNo = button.data('id');
//     Get selected dropdown value
//     var selectedValue = row.find('.show-report-dropdown').val();
//     $.ajax({
//         url: '/CameraSettings/UpdateCameraStatus',
//         type: 'POST',
//         cache: false,
//         headers: {
//             "Cache-Control": "no-cache, no-store, must-revalidate",
//             "Pragma": "no-cache", "Expires": "0"
//         }, data: {
//             id: incrNo,
//             Status: selectedValue
//         },
//         success: function (res) {
//             if (res.success) {
//                 Change dropdown back to text
//                 row.find('td:eq(3)').text(selectedValue);
//                 Change Save back to Edit button .
//                 removeClass('save-report-btn btn-success').addClass('edit-report-btn btn-primary').text('Edit'); alert(res.message);
//             } else {
//                 alert(res.message);
//             }
//         }, error: function () {
//             alert("Something went wrong.");
//         }
//     });
// });

$('#ListCameraSettingTable tbody').on('click', '.save-report-btn', function () {
    var button = $(this);
    var row = button.closest('tr');
    // Get IncrNo
    var incrNo = button.data('id');
    // Get selected dropdown value
    var selectedValue = row.find('.show-report-dropdown').val();
    $.ajax({
        url: '/CameraSettings/UpdateCameraStatus',
        type: 'POST',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            id: incrNo,
            Status: selectedValue
        },
        success: function (res) {
            if (res.success) {
                // Change dropdown back to text
                row.find('td:eq(3)').text(selectedValue);
                // Change Save button back to Edit button
                button.removeClass('save-report-btn btn-success').addClass('edit-report-btn btn-primary').text('Edit');
                alert(res.message);
            } else {
                alert(res.message);
            }
        },
        error: function () {
            alert("Something went wrong.");
        }
    });
});