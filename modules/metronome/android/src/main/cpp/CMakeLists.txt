cmake_minimum_required(VERSION 3.22.1)
project(metronome LANGUAGES CXX)

find_package(oboe REQUIRED CONFIG)

add_library(metronome SHARED
  core/ClickScheduler.cpp
  OboeEngine.cpp
  jni.cpp
)

target_include_directories(metronome PRIVATE ${CMAKE_CURRENT_SOURCE_DIR})
target_link_libraries(metronome PRIVATE oboe::oboe log)
