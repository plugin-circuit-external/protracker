# ProTracker as a threaded WCLAP: the plugin and the emulator as module.wasm, the page built with Vite from the packages
# pinned in commons/page/package-lock.json (npm --prefix wclap/commons/page ci) and the example modules.
cmake_minimum_required(VERSION 3.25)
project(protracker-wclap VERSION 1.0.0 LANGUAGES C ASM)

set(CMAKE_C_STANDARD 11)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)
set(CIRCUIT_FORGE "${CMAKE_CURRENT_LIST_DIR}/../../circuit-forge" CACHE PATH "circuit-forge checkout")
include("${CIRCUIT_FORGE}/cmake/circuit-forge.cmake")

set(ROOT "${CMAKE_CURRENT_LIST_DIR}/..")
set(HERE "${CMAKE_CURRENT_LIST_DIR}")
set(BUNDLE "${CMAKE_BINARY_DIR}/protracker.wclap")
# what the page offers, the first one is compiled in as the module a new plugin plays, see wclap/build.sh
set(EXAMPLES "jam_-_heatwave_cruise.mod" "8bit_castle.mod" "jam_-_highway_encounter.mod" "kc-dancinonamiga.mod")

# assets.h: the playroutine and the first example as C arrays
list(GET EXAMPLES 0 default_mod)
set(content "#include <stdint.h>\n")
foreach(array "ptplay|${ROOT}/assets/ptplay" "default_mod|${HERE}/mods/${default_mod}")
    string(REPLACE "|" ";" array "${array}")
    list(GET array 0 name)
    list(GET array 1 file)
    set_property(DIRECTORY APPEND PROPERTY CMAKE_CONFIGURE_DEPENDS "${file}")
    file(SIZE "${file}" size)
    file(READ "${file}" bytes HEX)
    string(REGEX REPLACE "(..)" "0x\\1," bytes "${bytes}")
    string(APPEND content "static const uint8_t ${name}[] = {${bytes}};\nstatic const uint32_t ${name}_len = ${size};\n")
endforeach()
file(GENERATE OUTPUT "${CMAKE_BINARY_DIR}/gen/assets.h" CONTENT "${content}")

add_executable(protracker_module protracker.c "${ROOT}/emu/ust.c" "${ROOT}/emu/musashi/m68kcpu.c" "${ROOT}/emu/musashi/m68kops.c")
target_compile_definitions(protracker_module PRIVATE M68K_NO_SETJMP)
target_include_directories(protracker_module PRIVATE "${CIRCUIT_FORGE_CLAP}" "${ROOT}/emu/musashi" "${CMAKE_BINARY_DIR}/gen")
circuit_forge_module(protracker_module BUNDLE "${BUNDLE}")

# the page
set(PACKAGES "${HERE}/commons/page/node_modules")
find_program(NODE node REQUIRED)
file(GLOB_RECURSE page_sources CONFIGURE_DEPENDS "${ROOT}/src/*.ts" "${ROOT}/src/*.tsx" "${ROOT}/src/*.sass" "${HERE}/page/*"
    "${PACKAGES}/@opendaw/*.js")
add_custom_command(OUTPUT "${BUNDLE}/index.html"
    COMMAND "${NODE}" "${PACKAGES}/vite/bin/vite.js" build -c "${HERE}/vite.config.mjs" --logLevel warn --outDir "${CMAKE_BINARY_DIR}/page"
    COMMAND ${CMAKE_COMMAND} -E rm -rf "${BUNDLE}/assets"
    COMMAND ${CMAKE_COMMAND} -E copy_directory "${CMAKE_BINARY_DIR}/page" "${BUNDLE}"
    COMMAND ${CMAKE_COMMAND} -E copy "${PACKAGES}/@opendaw/lib-std/LICENSE" "${BUNDLE}/LICENSE-AGPL-3.0.txt"
    DEPENDS ${page_sources} "${HERE}/vite.config.mjs" "${HERE}/commons/page/package-lock.json"
        "${PACKAGES}/@opendaw/lib-std/LICENSE" "${PACKAGES}/vite/LICENSE.md" VERBATIM)
list(TRANSFORM EXAMPLES PREPEND "${HERE}/mods/" OUTPUT_VARIABLE example_files)
list(JOIN EXAMPLES "\",\"" index)
file(GENERATE OUTPUT "${CMAKE_BINARY_DIR}/gen/index.json" CONTENT "[\"${index}\"]\n")
add_custom_command(OUTPUT "${BUNDLE}/mods/index.json"
    COMMAND ${CMAKE_COMMAND} -E make_directory "${BUNDLE}/mods"
    COMMAND ${CMAKE_COMMAND} -E copy ${example_files} "${CMAKE_BINARY_DIR}/gen/index.json" "${BUNDLE}/mods"
    DEPENDS ${example_files} "${CMAKE_BINARY_DIR}/gen/index.json" VERBATIM)
add_custom_target(protracker_page ALL DEPENDS "${BUNDLE}/index.html" "${BUNDLE}/mods/index.json")
