function attachCollapseEvents() {
    document.querySelectorAll('.collapse').forEach(function (el) {

        let arrow = document.querySelector('[data-arrow="' + el.id + '"]');
        if (!arrow) {
            return;
        }
        el.addEventListener('show.bs.collapse', function () {
            arrow.innerHTML = '▲';
        });
        el.addEventListener('hide.bs.collapse', function () {
            arrow.innerHTML = '▼';
        });
    });
}

$(document).ready(function () {

    // ============================================================
    // GET LOGIN DETAILS FROM SESSION STORAGE
    // ============================================================

    let authToken = sessionStorage.getItem("AuthToken");

    let roleCode = sessionStorage.getItem("RoleCode");

    // ============================================================
    // CHECK LOGIN
    // ============================================================

    if (!authToken || !roleCode) {
        window.location.href = "/Account/Login";
        return;
    }

    // ============================================================
    // LOAD MENU
    // ============================================================

    $.ajax({

        url: "/Menu/GetMenu",
        type: "GET",
        data: {
            roleCode: roleCode
        },

        // ========================================================
        // SUCCESS
        // ========================================================

        success: function (data) {

            if (!data || data.length === 0) {
                console.log("No menu found.");
                return;
            }


            let html = "";

            let groups = {};

            // ====================================================
            // ROLE NAME
            // ====================================================

            $("#lblRoleName").text(data[0].rolename || "");

            // ====================================================
            // GROUP MENU
            // ====================================================

            data.forEach(function (item) {

                let groupName = item.menU_GRPNAME || item.MENU_GRPNAME || "";

                if (!groupName) {
                    return;
                }

                if (!groups[groupName]) {
                    groups[groupName] = [];
                }

                groups[groupName].push(item);

            });

            let index = 0;

            // ====================================================
            // CREATE MENU GROUPS
            // ====================================================

            for (let group in groups) {

                let collapseId = "menu_" + index;

                // =================================================
                // GROUP HEADER
                // =================================================

                html += `<a href = "#${collapseId}" data-bs-toggle="collapse" class="d-flex justify-content-between align-items-center text-decoration-none">
                                    <span>
                                        <i class="bi bi-circle-fill me-2"></i>
                                            <span class="fw-bold fs-6"> ${group} </span>
                                    </span>
                                    <span class="menu-arrow" data-arrow="${collapseId}"> ▼ </span>
                                </a>
                                <div class="collapse ps-3" id="${collapseId}">`;

                // =================================================
                // CREATE CHILD MENU
                // =================================================

                groups[group].forEach(function (item) {

                    let url = item.menU_URL || item.MENU_URL || "";

                    let menuName = item.menU_NAME || item.MENU_NAME || "";

                    if (!url || !menuName) {
                        return;
                    }

                    // =================================================
                    // REMOVE EXISTING TOKEN
                    // =================================================

                    url = url.replace(/([?&])token=[^&]*/gi, "");

                    // =================================================
                    // CLEAN URL
                    // =================================================

                    url = url.replace(/[?&]$/, "");

                    // =================================================
                    // ADD AUTH TOKEN
                    // =================================================

                    let separator = url.includes("?") ? "&" : "?";

                    url += separator + "token=" + encodeURIComponent(authToken);

                    // =================================================
                    // CACHE BUSTER
                    // =================================================

                    url += "&t=" + Date.now();

                    // =================================================
                    // CHILD MENU HTML
                    // =================================================

                    html += `<a href="${url}" class="d-block text-decoration-none text-light py-1">
                                        <i class="bi bi-caret-right-fill me-2"></i>
                                            ${menuName}
                                    </a> `;

                });

                // =================================================
                // CLOSE GROUP
                // =================================================

                html += `</div>`;

                index++;
            }

            // ====================================================
            // SHOW MENU
            // ====================================================

            $("#menuContainer").html(html);

            // ====================================================
            // ATTACH COLLAPSE EVENTS
            // ====================================================

            attachCollapseEvents();
        },


        // ========================================================
        // ERROR
        // ========================================================

        error: function (xhr) {
            console.log("Menu loading failed:", xhr.status, xhr.responseText);

            if (xhr.status === 401 || xhr.status === 403) {
                sessionStorage.removeItem("GlobalLogin");
                sessionStorage.removeItem("RoleCode");
                sessionStorage.removeItem("AuthToken");
                window.location.href = "/Account/Login";
            }
        }
    });


    // ============================================================
    // DATATABLE
    // ============================================================

    if ($.fn.DataTable) {
        $('.datatable').DataTable({
            pageLength: 10,
            lengthChange: true,
            lengthMenu: [10, 25, 50, 100],
            searching: true,
            paging: true,
            ordering: true,
            language: { search: "" },
            initComplete: function () {
                $(this.api().table().container()).find('.dataTables_filter input').attr('placeholder', 'Search...');
            }
        });
    }

});