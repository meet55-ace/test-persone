-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Jul 27, 2026 at 10:44 PM
-- Server version: 5.7.44-48
-- PHP Version: 8.3.31

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `clickthe_HRM_SYSTEM_NEW`
--

-- --------------------------------------------------------

--
-- Table structure for table `clients`
--

CREATE TABLE `clients` (
  `id` int(11) NOT NULL,
  `first_name` varchar(100) COLLATE utf8_unicode_ci NOT NULL,
  `last_name` varchar(100) COLLATE utf8_unicode_ci DEFAULT NULL,
  `company_name` varchar(150) COLLATE utf8_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `designations`
--

CREATE TABLE `designations` (
  `id` int(11) NOT NULL,
  `unique_code` varchar(20) NOT NULL,
  `department_id` varchar(20) NOT NULL,
  `designation_name` varchar(50) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `designations`
--

INSERT INTO `designations` (`id`, `unique_code`, `department_id`, `designation_name`, `created_at`, `updated_at`) VALUES
(47, 'XmLBVOtWyOUCxU2', 'w5IB6Sah2fjo9t5', 'SEO Executive', '2026-07-24 00:15:35', '2026-07-24 00:15:35'),
(48, 'dt68K3g6d4g6S8g', 'w5IB6Sah2fjo9t5', 'Content Writer', '2026-07-24 00:16:07', '2026-07-24 00:16:07'),
(49, 'wQXcPGjGHIl3cni', 'w5IB6Sah2fjo9t5', 'Digital Marketing Manager', '2026-07-24 00:16:15', '2026-07-24 00:16:15'),
(50, 'S5uCfnl57SkDgKN', 'OYyQP8g5x7yV9vr', 'Jr. Quality Analyst', '2026-07-24 00:16:56', '2026-07-24 00:16:56'),
(51, 'jVaTJDWBCD9Lml8', 'OYyQP8g5x7yV9vr', 'Sr. Quality Analyst', '2026-07-24 00:17:17', '2026-07-24 00:17:17'),
(52, 'GcJKS2Nzw27jAZ8', 'OYyQP8g5x7yV9vr', ' Quality Analyst Manager', '2026-07-24 00:17:30', '2026-07-24 00:17:30'),
(53, '2hji1XzCyZCBVci', 'CxsrxHloq3pZeBq', 'Sr. Project Manager', '2026-07-24 00:18:36', '2026-07-24 00:18:36'),
(54, 'OBWB4y73aeRi2pM', 'CxsrxHloq3pZeBq', 'Trainee/ Jr. Project Coordinator ', '2026-07-24 00:18:48', '2026-07-24 00:18:48'),
(55, '9RB1RguuIoyuLrr', 'CxsrxHloq3pZeBq', 'Assistant project manager', '2026-07-24 00:18:58', '2026-07-24 00:18:58'),
(56, '8cvZXk1fXDv5vuY', 'doSEkzZKTYnxeHk', 'Jr. Web Designer', '2026-07-24 00:20:18', '2026-07-24 00:20:18'),
(57, '74lr6fMdykh1C1h', 'doSEkzZKTYnxeHk', 'Web Designer', '2026-07-24 00:20:28', '2026-07-24 00:20:28'),
(58, 'aId1vqS0REzXUm5', 'doSEkzZKTYnxeHk', 'Sr. Web Designer', '2026-07-24 00:20:39', '2026-07-24 00:20:39'),
(59, 'FqzlXlPvQsImZwg', '1mc1U2qTvdpHr2D', 'Jr. Business Developer Executive', '2026-07-24 00:21:45', '2026-07-24 00:21:45'),
(60, '7bVOMrpa7EzWoI8', '1mc1U2qTvdpHr2D', 'Sr. Business Developer Executive', '2026-07-24 00:21:59', '2026-07-24 00:21:59'),
(61, 'pylmzWyRgPvKSmi', '1mc1U2qTvdpHr2D', 'Business Developer Executive', '2026-07-24 00:22:12', '2026-07-24 00:22:12'),
(62, 'LMh2CG5MRkI5DuQ', 'glev5yn0YfnW0jh', 'Jr. Wordpress Developer', '2026-07-24 00:22:46', '2026-07-24 00:22:46'),
(63, '94rYl3DdyWfHdUP', 'glev5yn0YfnW0jh', 'Wordpress Developer', '2026-07-24 00:22:56', '2026-07-24 00:22:56'),
(64, 'u6LDcOrzT85ISPt', 'glev5yn0YfnW0jh', 'Sr. Wordpress Developer', '2026-07-24 00:23:08', '2026-07-24 00:23:08');

-- --------------------------------------------------------

--
-- Table structure for table `employees`
--

CREATE TABLE `employees` (
  `id` int(11) NOT NULL,
  `unique_code` varchar(20) NOT NULL,
  `photo` varchar(100) DEFAULT NULL,
  `first_name` varchar(50) DEFAULT NULL,
  `last_name` varchar(50) DEFAULT NULL,
  `father_name` varchar(50) DEFAULT NULL,
  `email` varchar(50) DEFAULT NULL,
  `company` varchar(30) DEFAULT NULL,
  `application_date` date DEFAULT NULL,
  `employee_id` varchar(30) DEFAULT NULL,
  `user_name` varchar(50) NOT NULL,
  `role` varchar(20) DEFAULT 'emp',
  `department_id` varchar(50) DEFAULT NULL,
  `designation_id` varchar(50) DEFAULT NULL,
  `joining_date` date DEFAULT NULL,
  `training_start_date` date DEFAULT NULL,
  `training_end_date` date DEFAULT NULL,
  `training_tenure` varchar(20) DEFAULT NULL,
  `official_job_start_date` date DEFAULT NULL,
  `official_job_end_date` date DEFAULT NULL,
  `official_job_tenure` varchar(20) DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `emp_status` varchar(10) DEFAULT 'on',
  `dob` date DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `local_address` text,
  `permanent_address` text,
  `gmail` varchar(50) DEFAULT NULL,
  `personal_gmail` varchar(255) NOT NULL,
  `work_gmail_password` varchar(255) NOT NULL,
  `work_slack_account` varchar(255) NOT NULL,
  `work_slack_password` varchar(255) NOT NULL,
  `skype` varchar(50) DEFAULT NULL,
  `have_vehical` varchar(255) DEFAULT NULL,
  `vehicle_no` varchar(255) NOT NULL,
  `tranportation_comment` text NOT NULL,
  `family_father_name` varchar(255) NOT NULL,
  `family_father_occupation` varchar(255) NOT NULL,
  `family_mother_name` varchar(255) NOT NULL,
  `family_mothr_occupation` varchar(255) NOT NULL,
  `family_sibiling` varchar(255) NOT NULL,
  `married` varchar(255) NOT NULL,
  `family_spous_name` varchar(255) NOT NULL,
  `t_shirt_size` varchar(5) DEFAULT NULL,
  `account_holder_name` varchar(60) DEFAULT NULL,
  `account_no` varchar(50) DEFAULT NULL,
  `bank_name` varchar(50) DEFAULT NULL,
  `branch_name` varchar(50) DEFAULT NULL,
  `ifsc_code` varchar(15) DEFAULT NULL,
  `emergency_person_name` varchar(50) DEFAULT NULL,
  `emergency_person_phone_no` varchar(50) DEFAULT NULL,
  `resume` varchar(100) DEFAULT NULL,
  `offer_letter` varchar(100) DEFAULT NULL,
  `appointment_letter` varchar(255) NOT NULL,
  `confidential_letter` varchar(255) NOT NULL,
  `joining_letter` varchar(100) DEFAULT NULL,
  `experience_letter` varchar(255) NOT NULL,
  `contract_and_aggrement` varchar(100) DEFAULT NULL,
  `id_proof` varchar(100) DEFAULT NULL,
  `letters` varchar(100) DEFAULT NULL,
  `certificate` varchar(100) DEFAULT NULL,
  `misc` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `employees`
--

INSERT INTO `employees` (`id`, `unique_code`, `photo`, `first_name`, `last_name`, `father_name`, `email`, `company`, `application_date`, `employee_id`, `user_name`, `role`, `department_id`, `designation_id`, `joining_date`, `training_start_date`, `training_end_date`, `training_tenure`, `official_job_start_date`, `official_job_end_date`, `official_job_tenure`, `gender`, `emp_status`, `dob`, `phone`, `local_address`, `permanent_address`, `gmail`, `personal_gmail`, `work_gmail_password`, `work_slack_account`, `work_slack_password`, `skype`, `have_vehical`, `vehicle_no`, `tranportation_comment`, `family_father_name`, `family_father_occupation`, `family_mother_name`, `family_mothr_occupation`, `family_sibiling`, `married`, `family_spous_name`, `t_shirt_size`, `account_holder_name`, `account_no`, `bank_name`, `branch_name`, `ifsc_code`, `emergency_person_name`, `emergency_person_phone_no`, `resume`, `offer_letter`, `appointment_letter`, `confidential_letter`, `joining_letter`, `experience_letter`, `contract_and_aggrement`, `id_proof`, `letters`, `certificate`, `misc`, `created_at`, `updated_at`) VALUES
(1, 'dA3oGUQPKg579M8', NULL, 'Riyaben', 'Patel', 'Rameshbhai Patel', 'riyaben@example.com', 'GreenCubes', NULL, NULL, 'riyaben', 'emp', 'fqtluhfrYx9aJJP', '2', '2026-01-15', NULL, NULL, NULL, NULL, NULL, NULL, 'female', 'on', '1998-04-12', '9998887770', 'Ahmedabad, Gujarat', 'Ahmedabad, Gujarat', NULL, '', '', '', '', NULL, NULL, '', '', '', '', '', '', '', '', '', NULL, 'Riyaben Patel', '123456789012', 'Bank of India', 'Maninagar', 'BKID0001234', 'Rameshbhai Patel', '9998887775', NULL, NULL, '', '', NULL, '', NULL, NULL, NULL, NULL, NULL, '2026-07-22 00:41:22', '2026-07-23 10:45:22'),
(7, 'WRltp0iKqK2u7LJ', NULL, 'Riyaben2', 'Patel', NULL, 'mirajmor@gmail.com', 'test', NULL, NULL, 'miraj', 'admin', NULL, '2', '2026-07-25', NULL, NULL, NULL, NULL, NULL, NULL, 'male', 'on', '2026-07-17', '9998887770', 'testing', NULL, NULL, '', '', '', '', NULL, NULL, '', '', '', '', '', '', '', '', '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '', '', NULL, '', NULL, NULL, NULL, NULL, NULL, '2026-07-22 23:01:27', '2026-07-23 11:39:34'),
(8, 'C967bvSyh8sVnNy', NULL, 'Amit', 'Shah', 'Mahesh Shah', 'amit.shah@example.com', 'GreenCubes', NULL, NULL, 'amitshah', 'emp', '2', '2', '2025-09-10', NULL, NULL, NULL, NULL, NULL, NULL, 'male', 'on', '1996-08-20', '9876543210', 'Surat, Gujarat', 'Surat, Gujarat', NULL, '', '', '', '', NULL, NULL, '', '', '', '', '', '', '', '', '', NULL, 'Amit Shah', '234567890123', 'State Bank of India', 'Adajan', 'SBIN0005678', 'Mahesh Shah', '9876543209', NULL, NULL, '', '', NULL, '', NULL, NULL, NULL, NULL, NULL, '2026-07-24 01:15:06', '2026-07-24 07:15:06'),
(9, 'RrFIszO9SWFNKmk', NULL, 'Neha', 'Joshi', 'Rajesh Joshi', 'neha.joshi@example.com', 'GreenCubes', '1899-11-29', '', 'nehajoshi', 'emp', 'doSEkzZKTYnxeHk', '3', '2026-02-27', '1899-11-29', '1899-11-29', NULL, '1899-11-29', '1899-11-29', NULL, 'female', 'on', '1999-02-16', '9123456789', 'Vadodara, Gujarat', 'Vadodara, Gujarat', NULL, '', '', '', '', NULL, NULL, '', '', '', '', '', '', '', '', '', NULL, 'Neha Joshi', '345678901234', 'HDFC Bank', 'Alkapuri', 'HDFC0001234', 'Rajesh Joshi', '9123456788', NULL, NULL, '', '', NULL, '', NULL, NULL, NULL, NULL, NULL, '2026-07-24 01:15:46', '2026-07-24 07:23:35'),
(10, 'uB62xFWWQpkwS6m', NULL, 'meet', 'padaliya', NULL, 'meetpadaliya@gmail.com', 'GreenCubes', NULL, NULL, 'meet', 'emp', 'CxsrxHloq3pZeBq', '9RB1RguuIoyuLrr', '2026-07-16', NULL, NULL, NULL, NULL, NULL, NULL, 'male', 'on', '2026-07-07', '123456789', 'abad', NULL, NULL, '', '', '', '', NULL, NULL, '', '', '', '', '', '', '', '', '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '', '', NULL, '', NULL, NULL, NULL, NULL, NULL, '2026-07-24 01:26:47', '2026-07-24 07:26:47'),
(11, 'G1shpymVkFkqSJ0', NULL, 'Riyaben', 'Patel', 'Rameshbhai Patel', 'riyaben@example.com', 'GreenCubes', NULL, NULL, 'riyaben', 'emp', '1', '1', '2026-01-15', NULL, NULL, NULL, NULL, NULL, NULL, 'female', 'on', '1998-04-12', '9998887776', 'Ahmedabad, Gujarat', 'Ahmedabad, Gujarat', NULL, '', '', '', '', NULL, NULL, '', '', '', '', '', '', '', '', '', NULL, 'Riyaben Patel', '123456789012', 'Bank of India', 'Maninagar', 'BKID0001234', 'Rameshbhai Patel', '9998887775', NULL, NULL, '', '', NULL, '', NULL, NULL, NULL, NULL, NULL, '2026-07-27 01:01:42', '2026-07-27 07:01:42');

-- --------------------------------------------------------

--
-- Table structure for table `projects`
--

CREATE TABLE `projects` (
  `id` int(11) NOT NULL,
  `project_code` varchar(20) COLLATE utf8_unicode_ci NOT NULL DEFAULT 'TEMP',
  `unique_code` varchar(30) COLLATE utf8_unicode_ci NOT NULL,
  `name` varchar(150) COLLATE utf8_unicode_ci NOT NULL,
  `description` text COLLATE utf8_unicode_ci,
  `owner_id` int(11) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('active','deactivated','completed') COLLATE utf8_unicode_ci DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `client_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

--
-- Dumping data for table `projects`
--

INSERT INTO `projects` (`id`, `project_code`, `unique_code`, `name`, `description`, `owner_id`, `start_date`, `end_date`, `status`, `created_at`, `client_id`) VALUES
(1, 'GR-1', 'P9cLm2Qx7Vn4AbCd', 'Website Redesign v2', 'Updated description', 1, '2026-08-01', '2026-12-31', 'active', '2026-07-24 07:27:55', NULL),
(2, 'GR-2', 'K8wRt5Yp1Hs6DeFg', 'Mobile App Development', 'Build and launch the new customer mobile application', 1, '2026-09-01', '2027-02-28', 'deactivated', '2026-07-24 08:02:02', NULL),
(3, 'GR-3', 'M3aQz8Jk4Lu9BcXe', 'Website Redesign', 'Q1 website revamp project', 1, '2026-08-01', '2026-12-31', 'active', '2026-07-27 07:07:15', NULL),
(4, 'GR-4', 'N7vDs2Wp6Er1HgTy', 'Website Redesign', 'Q1 website revamp project', 7, '2026-08-01', '2026-12-31', 'active', '2026-07-27 09:20:18', NULL),
(5, 'GR-5', 'B5xKn9Cf3Ua7ZiPo', 'Website Redesign', 'Q1 website revamp project', 7, '2026-08-01', '2026-12-31', 'active', '2026-07-27 09:28:00', NULL),
(6, 'GR-6', 'R4mJe8Vq2Ls6DoXa', 'Test', 'test', 10, '2026-07-28', '2026-07-29', 'active', '2026-07-27 12:31:00', NULL),
(7, 'GR-7', 'T6pYw3Gh9Kb5NcRu', 'Test2', 'test2', 10, '2026-07-28', '2026-07-29', 'active', '2026-07-27 12:36:38', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `project_documents`
--

CREATE TABLE `project_documents` (
  `id` int(11) NOT NULL,
  `unique_code` varchar(30) COLLATE utf8_unicode_ci NOT NULL,
  `project_id` int(11) NOT NULL,
  `file_name` varchar(255) COLLATE utf8_unicode_ci NOT NULL,
  `file_path` varchar(500) COLLATE utf8_unicode_ci NOT NULL,
  `mime_type` varchar(150) COLLATE utf8_unicode_ci DEFAULT NULL,
  `file_size` bigint(20) DEFAULT NULL,
  `uploaded_by` int(11) DEFAULT NULL,
  `uploaded_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `project_users`
--

CREATE TABLE `project_users` (
  `id` int(11) NOT NULL,
  `project_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `project_role` varchar(50) COLLATE utf8_unicode_ci DEFAULT 'Employee',
  `portal_role` varchar(50) COLLATE utf8_unicode_ci DEFAULT 'Employee'
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

--
-- Dumping data for table `project_users`
--

INSERT INTO `project_users` (`id`, `project_id`, `employee_id`, `project_role`, `portal_role`) VALUES
(1, 1, 1, 'Manager', 'Employee'),
(2, 2, 1, 'Project Owner', 'Portal Owner'),
(4, 3, 1, 'Project Owner', 'Portal Owner'),
(6, 4, 7, 'Project Owner', 'Portal Owner'),
(7, 5, 7, 'Project Owner', 'Portal Owner'),
(8, 6, 10, 'Project Owner', 'Portal Owner'),
(9, 7, 10, 'Project Owner', 'Portal Owner');

-- --------------------------------------------------------

--
-- Table structure for table `tasks`
--

CREATE TABLE `tasks` (
  `id` int(11) NOT NULL,
  `unique_code` varchar(30) COLLATE utf8_unicode_ci NOT NULL,
  `project_id` int(11) NOT NULL,
  `task_list_id` int(11) DEFAULT NULL,
  `task_name` varchar(150) COLLATE utf8_unicode_ci NOT NULL,
  `description` text COLLATE utf8_unicode_ci,
  `owner_id` int(11) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `priority` enum('none','low','medium','high') COLLATE utf8_unicode_ci DEFAULT 'none',
  `status` enum('open','pending','in_progress','completed','closed') COLLATE utf8_unicode_ci DEFAULT 'open',
  `percent_complete` int(11) DEFAULT '0',
  `reminder` varchar(50) COLLATE utf8_unicode_ci DEFAULT NULL,
  `is_repeating` tinyint(1) DEFAULT '0',
  `repeat_end_date` date DEFAULT NULL,
  `repeat_parent_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

--
-- Dumping data for table `tasks`
--

INSERT INTO `tasks` (`id`, `unique_code`, `project_id`, `task_list_id`, `task_name`, `description`, `owner_id`, `start_date`, `due_date`, `priority`, `status`, `percent_complete`, `reminder`, `is_repeating`, `repeat_end_date`, `repeat_parent_id`, `created_at`) VALUES
(1, 'Xr3Pa8Lm5Vq2JdNw', 1, 1, 'Design homepage mockup', 'Include hero banner and services section', 7, '2026-08-01', '2026-08-05', 'high', 'open', 0, '1_day_before', 0, NULL, NULL, '2026-07-27 08:44:54');

-- --------------------------------------------------------

--
-- Table structure for table `task_assignees`
--

CREATE TABLE `task_assignees` (
  `task_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

--
-- Dumping data for table `task_assignees`
--

INSERT INTO `task_assignees` (`task_id`, `employee_id`) VALUES
(1, 7);

-- --------------------------------------------------------

--
-- Table structure for table `task_files`
--

CREATE TABLE `task_files` (
  `id` int(11) NOT NULL,
  `unique_code` varchar(30) COLLATE utf8_unicode_ci NOT NULL,
  `task_id` int(11) NOT NULL,
  `file_name` varchar(255) COLLATE utf8_unicode_ci NOT NULL,
  `file_path` varchar(500) COLLATE utf8_unicode_ci NOT NULL,
  `mime_type` varchar(150) COLLATE utf8_unicode_ci DEFAULT NULL,
  `file_size` bigint(20) DEFAULT NULL,
  `uploaded_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `task_lists`
--

CREATE TABLE `task_lists` (
  `id` int(11) NOT NULL,
  `unique_code` varchar(30) COLLATE utf8_unicode_ci NOT NULL,
  `project_id` int(11) NOT NULL,
  `name` varchar(150) COLLATE utf8_unicode_ci NOT NULL,
  `sort_order` int(11) DEFAULT '0',
  `is_completed_list` tinyint(1) DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

--
-- Dumping data for table `task_lists`
--

INSERT INTO `task_lists` (`id`, `unique_code`, `project_id`, `name`, `sort_order`, `is_completed_list`) VALUES
(1, 'Hs8Qm1Vr6Kp3ZtDx', 1, 'Design Phase - Renamed', 1, 0),
(2, 'Jw4Nc7La2Yq9BeRu', 2, 'General', 0, 0),
(3, 'Cv6Xp3Md8Tk1QzHa', 3, 'General', 0, 0),
(4, 'Lu2Br9Vn5Ks7DeWq', 1, 'Design Phase', 1, 0),
(5, 'Ye7Qa4Px1Mm8CtZv', 4, 'General', 0, 0),
(6, 'Gk3Wu6Hr9Lp2BxNa', 5, 'General', 0, 0),
(7, 'Zt5Df8Qm4Vr1KpXc', 6, 'General', 0, 0),
(8, 'Nb9Ls2Ye7Qa5DwHu', 7, 'General', 0, 0);

-- --------------------------------------------------------

--
-- Table structure for table `tbl_departments`
--

CREATE TABLE `tbl_departments` (
  `id` int(11) NOT NULL,
  `unique_code` varchar(20) NOT NULL,
  `department_name` varchar(50) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `tbl_departments`
--

INSERT INTO `tbl_departments` (`id`, `unique_code`, `department_name`, `created_at`, `updated_at`) VALUES
(53, 'w5IB6Sah2fjo9t5', 'Digital Marketing', '2026-07-24 00:07:15', '2026-07-24 06:07:15'),
(54, 'OYyQP8g5x7yV9vr', 'Quality Analyst', '2026-07-24 00:08:31', '2026-07-24 06:08:31'),
(55, 'CxsrxHloq3pZeBq', 'Project Management', '2026-07-24 00:08:43', '2026-07-24 06:08:43'),
(56, 'doSEkzZKTYnxeHk', 'Web Design', '2026-07-24 00:08:51', '2026-07-24 06:08:51'),
(57, '1mc1U2qTvdpHr2D', 'Sales', '2026-07-24 00:08:59', '2026-07-24 06:08:59'),
(58, 'glev5yn0YfnW0jh', 'Web Development', '2026-07-24 00:09:08', '2026-07-24 06:09:08');

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `id` int(11) NOT NULL,
  `user_code` varchar(50) NOT NULL,
  `user_name` varchar(20) NOT NULL,
  `email` varchar(50) NOT NULL,
  `password` varchar(200) NOT NULL,
  `first_name` varchar(30) NOT NULL,
  `last_name` varchar(30) NOT NULL,
  `role` varchar(20) NOT NULL,
  `status` varchar(10) NOT NULL DEFAULT 'on',
  `user_type` varchar(30) DEFAULT NULL,
  `menu_access` longtext,
  `photo` varchar(100) DEFAULT NULL,
  `deficitemail` text NOT NULL,
  `has_seen_guidelines` tinyint(1) DEFAULT '0',
  `slack_username` varchar(50) DEFAULT NULL,
  `slack_user_id` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`id`, `user_code`, `user_name`, `email`, `password`, `first_name`, `last_name`, `role`, `status`, `user_type`, `menu_access`, `photo`, `deficitemail`, `has_seen_guidelines`, `slack_username`, `slack_user_id`) VALUES
(1, 'CahLqWljlwMrpfj', 'admin', 'admin@example.com', '$2b$10$MrYyOHJPG9C.ev71j00squu4UfgVS8co7GRjkoo9etK4U4.srFipa', 'Admin', 'mor', 'CEO', 'on', 'admin', NULL, NULL, '', 0, NULL, NULL),
(2, 'dA3oGUQPKg579M8', 'riyank', 'riyank@example.com', '$2b$10$2e7jTslIIW51smeDrTo2pO7wUoveAT.ai3raGyJSvqBo4SxV78Y/S', 'Riyaben', 'Patel', 'emp', 'on', 'user', NULL, NULL, '', 0, NULL, NULL),
(8, 'WRltp0iKqK2u7LJ', 'miraj', 'mirajmor@gmail.com', '$2b$10$LX0F1vOGDk0PP3BYo1yVHeDzSdCts2P91VkI6UpaS7Q49FJPb51jG', 'Riyaben2', 'Patel', 'admin', 'on', 'user', NULL, NULL, '', 0, NULL, NULL),
(9, 'C967bvSyh8sVnNy', 'amitshah', 'amit.shah@example.com', '$2b$10$ZyivRflr1fMbrZZN7ciVQ.SckvVnt5tokK2buXn8VF6NU.PgOluuO', 'Amit', 'Shah', 'emp', 'on', 'user', NULL, NULL, '', 0, NULL, NULL),
(10, 'RrFIszO9SWFNKmk', 'nehajoshi', 'neha.joshi@example.com', '$2b$10$pHgMy6Ii8H5yWswukxqebe6m/NbilH0g7Gp.z.vo0XHYUoK6P1RGq', 'Neha', 'Joshi', 'emp', 'on', 'user', NULL, NULL, '', 0, NULL, NULL),
(11, 'uB62xFWWQpkwS6m', 'meet', 'meetpadaliya@gmail.com', '$2b$10$hOWZF0X18rFjc3SZewlEgeJ1/l1PRbl8qy78wdAAX5Ep3AIfHERCy', 'meet', 'padaliya', 'emp', 'on', 'user', NULL, NULL, '', 0, NULL, NULL),
(12, 'G1shpymVkFkqSJ0', 'riyaben', 'riyaben@example.com', '$2b$10$J4MG2SKO5Ed/pV/v18w4AuOia1QCe2.KGFjOfZVRmUZkeIf1qLyZm', 'Riyaben', 'Patel', 'emp', 'on', 'user', NULL, NULL, '', 0, NULL, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `clients`
--
ALTER TABLE `clients`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `designations`
--
ALTER TABLE `designations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`unique_code`),
  ADD KEY `department_id` (`department_id`);

--
-- Indexes for table `employees`
--
ALTER TABLE `employees`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`unique_code`);

--
-- Indexes for table `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`unique_code`),
  ADD KEY `owner_id` (`owner_id`),
  ADD KEY `client_id` (`client_id`);

--
-- Indexes for table `project_documents`
--
ALTER TABLE `project_documents`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`unique_code`),
  ADD KEY `project_id` (`project_id`),
  ADD KEY `uploaded_by` (`uploaded_by`);

--
-- Indexes for table `project_users`
--
ALTER TABLE `project_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_project_employee` (`project_id`,`employee_id`),
  ADD KEY `employee_id` (`employee_id`);

--
-- Indexes for table `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`unique_code`),
  ADD KEY `project_id` (`project_id`),
  ADD KEY `task_list_id` (`task_list_id`),
  ADD KEY `owner_id` (`owner_id`),
  ADD KEY `repeat_parent_id` (`repeat_parent_id`);

--
-- Indexes for table `task_assignees`
--
ALTER TABLE `task_assignees`
  ADD PRIMARY KEY (`task_id`,`employee_id`),
  ADD KEY `employee_id` (`employee_id`);

--
-- Indexes for table `task_files`
--
ALTER TABLE `task_files`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`unique_code`),
  ADD KEY `task_id` (`task_id`);

--
-- Indexes for table `task_lists`
--
ALTER TABLE `task_lists`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`unique_code`),
  ADD KEY `project_id` (`project_id`);

--
-- Indexes for table `tbl_departments`
--
ALTER TABLE `tbl_departments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_code` (`unique_code`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_name` (`user_name`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `user_code` (`user_code`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `clients`
--
ALTER TABLE `clients`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `designations`
--
ALTER TABLE `designations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=65;

--
-- AUTO_INCREMENT for table `employees`
--
ALTER TABLE `employees`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `projects`
--
ALTER TABLE `projects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `project_documents`
--
ALTER TABLE `project_documents`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `project_users`
--
ALTER TABLE `project_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `task_files`
--
ALTER TABLE `task_files`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `task_lists`
--
ALTER TABLE `task_lists`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `tbl_departments`
--
ALTER TABLE `tbl_departments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=59;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `projects`
--
ALTER TABLE `projects`
  ADD CONSTRAINT `projects_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `projects_ibfk_2` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `project_documents`
--
ALTER TABLE `project_documents`
  ADD CONSTRAINT `project_documents_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `project_documents_ibfk_2` FOREIGN KEY (`uploaded_by`) REFERENCES `employees` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `project_users`
--
ALTER TABLE `project_users`
  ADD CONSTRAINT `project_users_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `project_users_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `tasks`
--
ALTER TABLE `tasks`
  ADD CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `tasks_ibfk_2` FOREIGN KEY (`task_list_id`) REFERENCES `task_lists` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `tasks_ibfk_3` FOREIGN KEY (`owner_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `tasks_ibfk_4` FOREIGN KEY (`repeat_parent_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_assignees`
--
ALTER TABLE `task_assignees`
  ADD CONSTRAINT `task_assignees_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_assignees_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_files`
--
ALTER TABLE `task_files`
  ADD CONSTRAINT `task_files_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_lists`
--
ALTER TABLE `task_lists`
  ADD CONSTRAINT `task_lists_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
