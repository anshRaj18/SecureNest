import React from 'react';
import Logout from "./Logout";
import { NavbarGenerate } from "./NavbarGenerate";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
    const { user, isAuthenticated } = useAuth();

    return (
        isAuthenticated && (
            <>
                <div className="absolute inset-0 -z-10 h-full w-full bg-white bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]">
                    <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#C9EBFF,transparent)]"></div>
                </div>

                <NavbarGenerate />
                <div className="profile p-8 m-2 w-full text-xl">
                    <div className="flex h-32 w-32 items-center justify-center rounded-full bg-slate-800 text-4xl font-bold text-white">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <h2>Username: <span className="font-semibold">
                        {user?.name}
                    </span>
                    </h2>
                    <ul className="pl-6 md:auto list-none">
                        <li className="border-2 my-2 p-3">Email: <span className="font-semibold">
                            {user?.email}
                        </span>
                        </li>

                        <li className="border-2 my-2 p-3">
                            User ID: <span className="font-semibold">{user?.id}</span>
                        </li>
                    </ul>
                    <button className="w-24 h-8 border rounded-xl m-2 bg-slate-300 hover:scale-105 transition-transform">
                        <Logout />
                    </button>
                </div>
            </>
        )
    )
}

export default Profile
