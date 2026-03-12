import { Navbar } from "@/components/Navbar"
import { Hero } from "@/components/Hero"
import { FeatureSection } from "@/components/FeatureSection"
import { PricingTable } from "@/components/PricingTable"
import { TrustBadges } from "@/components/TrustBadges"

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero />
      <div id="features">
        <FeatureSection />
      </div>
      <div id="pricing">
        <PricingTable />
      </div>
      <div id="testimonials">
        <TrustBadges />
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center">
                  <span className="text-white font-bold">AI</span>
                </div>
                <span className="font-bold">AI 决策平台</span>
              </div>
              <p className="text-gray-400 text-sm">
                智能游戏数据分析，驱动业务增长
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">产品</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white">功能介绍</a></li>
                <li><a href="#" className="hover:text-white">价格方案</a></li>
                <li><a href="#" className="hover:text-white">客户案例</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">公司</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white">关于我们</a></li>
                <li><a href="#" className="hover:text-white">联系我们</a></li>
                <li><a href="#" className="hover:text-white">加入我们</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">联系方式</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>邮箱: contact@example.com</li>
                <li>电话: 400-123-4567</li>
                <li>地址: 北京市朝阳区</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400 text-sm">
            © 2024 AI 决策平台. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  )
}
