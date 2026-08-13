let table;
let tableData = [];

$(document).ready(function () {
    loadRoleTable();
});

$("#newRoleBtn").click(function (e) {
    sessionStorage.removeItem("RoleCode");
    sessionStorage.setItem("Mode", "New");

    window.location.href ="/RoleList/AssignRole?t=" + new Date().getTime();
});

function Update(code) {

    sessionStorage.setItem("RoleCode", code);
    sessionStorage.setItem("Mode", "Edit");

    window.location.href = "/RoleList/AssignRole?t=" + new Date().getTime();
}

function loadRoleTable() {
    let table = $('#RoleListTable').DataTable();

    $.ajax({
        url:'/RoleList/GetRoleList?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {},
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

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                '<button class="btn btn-sm btn-primary" onclick="Update(' + item.code + ')"><b>Update Role</b></button>',
                item.code,
                item.rolename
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
