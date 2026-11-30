import { createInertiaApp } from "@inertiajs/vue3";
import createServer from "@inertiajs/vue3/server";
import { renderToString } from "@vue/server-renderer";
import { createSSRApp, h } from "vue";
import { ZiggyVue } from "ziggy-js";
async function resolvePageComponent(path, pages) {
  for (const p of Array.isArray(path) ? path : [path]) {
    const page = pages[p];
    if (typeof page === "undefined") {
      continue;
    }
    return typeof page === "function" ? page() : page;
  }
  throw new Error(`Page not found: ${path}`);
}
const appName = "Globossensacional";
createServer(
  (page) => createInertiaApp({
    page,
    render: renderToString,
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(
      `./Pages/${name}.vue`,
<<<<<<< HEAD
      /* @__PURE__ */ Object.assign({ "./Pages/Auth/ConfirmPassword.vue": () => import("./assets/ConfirmPassword-C8WGSxWb.js"), "./Pages/Auth/ForgotPassword.vue": () => import("./assets/ForgotPassword-BWGtktDM.js"), "./Pages/Auth/Login.vue": () => import("./assets/Login-DOX2pQ3J.js"), "./Pages/Auth/Register.vue": () => import("./assets/Register-HDrpQGNf.js"), "./Pages/Auth/ResetPassword.vue": () => import("./assets/ResetPassword-zZOp2EEj.js"), "./Pages/Auth/VerifyEmail.vue": () => import("./assets/VerifyEmail-CfdwaHEd.js"), "./Pages/AvisoPrivacidad.vue": () => import("./assets/AvisoPrivacidad-BLKltEZp.js"), "./Pages/ComingSoon.vue": () => import("./assets/ComingSoon-FG81qgaS.js"), "./Pages/Dashboard.vue": () => import("./assets/Dashboard-MV1lBBEE.js"), "./Pages/Dashboard/Correos.vue": () => import("./assets/Correos-BKCxJY8K.js"), "./Pages/EncuentraDistribuidor.vue": () => import("./assets/EncuentraDistribuidor-uqoqsmI6.js"), "./Pages/HazloTuMismo.vue": () => import("./assets/HazloTuMismo-cdo6ExXB.js"), "./Pages/Home.vue": () => import("./assets/Home-sCN-_y53.js"), "./Pages/Inspirate.vue": () => import("./assets/Inspirate-32FROG4e.js"), "./Pages/Nosotros.vue": () => import("./assets/Nosotros-tMESM3yX.js"), "./Pages/Productos.vue": () => import("./assets/Productos-DwlxmRr_.js"), "./Pages/Profile/Edit.vue": () => import("./assets/Edit-B-YlFW4R.js"), "./Pages/Profile/Partials/DeleteUserForm.vue": () => import("./assets/DeleteUserForm-ByraRc7m.js"), "./Pages/Profile/Partials/UpdatePasswordForm.vue": () => import("./assets/UpdatePasswordForm-BLUyY0MX.js"), "./Pages/Profile/Partials/UpdateProfileInformationForm.vue": () => import("./assets/UpdateProfileInformationForm-CJ9XAHY3.js"), "./Pages/PromocionesHalloween2026.vue": () => import("./assets/PromocionesHalloween2026-CuT-E8od.js"), "./Pages/Welcome.vue": () => import("./assets/Welcome-B_OFjUa9.js") })
=======
      /* @__PURE__ */ Object.assign({ "./Pages/Auth/ConfirmPassword.vue": () => import("./assets/ConfirmPassword-C8WGSxWb.js"), "./Pages/Auth/ForgotPassword.vue": () => import("./assets/ForgotPassword-BWGtktDM.js"), "./Pages/Auth/Login.vue": () => import("./assets/Login-DOX2pQ3J.js"), "./Pages/Auth/Register.vue": () => import("./assets/Register-HDrpQGNf.js"), "./Pages/Auth/ResetPassword.vue": () => import("./assets/ResetPassword-zZOp2EEj.js"), "./Pages/Auth/VerifyEmail.vue": () => import("./assets/VerifyEmail-CfdwaHEd.js"), "./Pages/AvisoPrivacidad.vue": () => import("./assets/AvisoPrivacidad-B4QvPNzR.js"), "./Pages/ComingSoon.vue": () => import("./assets/ComingSoon-Bx2INgIC.js"), "./Pages/Dashboard.vue": () => import("./assets/Dashboard-MV1lBBEE.js"), "./Pages/Dashboard/Correos.vue": () => import("./assets/Correos-BKCxJY8K.js"), "./Pages/EncuentraDistribuidor.vue": () => import("./assets/EncuentraDistribuidor-CMNNIF5V.js"), "./Pages/HazloTuMismo.vue": () => import("./assets/HazloTuMismo-DZHgHHEo.js"), "./Pages/Home.vue": () => import("./assets/Home-BZaCe3b8.js"), "./Pages/Inspirate.vue": () => import("./assets/Inspirate-BMvZpgSw.js"), "./Pages/Nosotros.vue": () => import("./assets/Nosotros-qWQo46yw.js"), "./Pages/Productos.vue": () => import("./assets/Productos-C-liylXh.js"), "./Pages/Profile/Edit.vue": () => import("./assets/Edit-B-YlFW4R.js"), "./Pages/Profile/Partials/DeleteUserForm.vue": () => import("./assets/DeleteUserForm-ByraRc7m.js"), "./Pages/Profile/Partials/UpdatePasswordForm.vue": () => import("./assets/UpdatePasswordForm-BLUyY0MX.js"), "./Pages/Profile/Partials/UpdateProfileInformationForm.vue": () => import("./assets/UpdateProfileInformationForm-CJ9XAHY3.js"), "./Pages/PromocionesHalloween2026.vue": () => import("./assets/PromocionesHalloween2026-BDG4ZUev.js"), "./Pages/Welcome.vue": () => import("./assets/Welcome-B_OFjUa9.js") })
>>>>>>> 3ad1efb77655d9f694d7d01184a3bd676a2db184
    ),
    setup({ App, props, plugin }) {
      return createSSRApp({ render: () => h(App, props) }).use(plugin).use(ZiggyVue, {
        ...page.props.ziggy,
        location: new URL(page.props.ziggy.location)
      });
    }
  })
);
