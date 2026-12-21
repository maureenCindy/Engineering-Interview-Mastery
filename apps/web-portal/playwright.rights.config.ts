import {defineConfig} from "@playwright/test";
export default defineConfig({
  testDir:"./e2e",testMatch:"account-rights.spec.ts",workers:1,timeout:90000,
  use:{baseURL:"http://127.0.0.1:4173",viewport:{width:1280,height:900},browserName:"chromium",
    launchOptions:{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||undefined}},
  webServer:{command:"npm run preview",url:"http://127.0.0.1:4173",reuseExistingServer:false,timeout:30000},
});
