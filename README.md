# HRMS mobile

This repository owns the React Native app for Android and iOS. It builds independently of the React web app. At runtime it calls the existing Node.js API over HTTPS. PostgreSQL stays behind that API.

**First milestone** — Launch the app and display the result of one approved read-only request in a test environment. No new backend, offline database or HR modules are needed for this milestone.

## Set up the project

Use the path that matches your repository. This guide uses TypeScript, the React Native Community CLI and npm as defaults for a new app. Keep the existing toolchain if the mobile project already has one.

### Starting from an empty directory

1. Follow the [native environment setup](https://reactnative.dev/docs/set-up-your-environment) for your host and target. Android needs a compatible JDK, Android Studio and an SDK. Local iOS builds need macOS, Xcode and CocoaPods.
2. Run the following from the parent directory, outside the web repository.

   ```sh
   npx @react-native-community/cli@latest init HrmsMobile
   cd HrmsMobile
   ```

3. Use the generated directory as the mobile repository root. Copy these five Markdown files beside package.json. Merge any existing README or agent instructions. Keep useful platform notes.
4. Commit the generated project and one JavaScript lockfile. Record the working Node and package manager versions in the project configuration. Keep generated dependency directories out of Git.

### Working from a mobile clone

From the directory containing package.json, use `npm ci` if package-lock.json is present. For another lockfile, use its matching package manager and the repository scripts. Skip project generation.

### Launch the app

For iOS, install native dependencies from the app root on macOS.

```sh
(cd ios && bundle install && bundle exec pod install)
```

Start Metro with `npm start`. In a second terminal at the app root, use `npm run android` with a running emulator or attached device, or `npm run ios` on macOS. Confirm that the template opens before adding API code.

## Connect the first screen

1. Complete the [API worksheet](API.md) from the existing service documentation or a sanitized example. The repository URL is not the API URL.
2. Follow the [mobile architecture](ARCHITECTURE.md) to add one feature. Until the contract is confirmed, use a test fixture only in tests or an explicitly labeled development preview.
3. Run the [verification checklist](TASK.md). Keep the [agent instructions](AGENTS.md) at the repository root.

For project generation and native dependency troubleshooting, see the [React Native CLI guide](https://reactnative.dev/docs/getting-started-without-a-framework).
